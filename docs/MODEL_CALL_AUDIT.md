# Model Call Audit

**Task ID:** P1-T004
**Phase:** Phase 1 - Base Code Audit
**Track:** Track A - Core Architecture
**Title:** Audit existing model-call architecture
**Audit date:** 2026-04-27
**Branch:** `codex/import-arkkno-source`

## 1. Audit Summary

The imported LLM Wiki / ArkKno codebase already has a useful central streaming abstraction for text-generation calls, but it does not yet have the target product's full Model Router boundary.

Current model-related behavior is split across:

- Text generation: `src/lib/llm-client.ts` and `src/lib/llm-providers.ts`.
- Provider presets and settings UI: `src/components/settings/llm-presets.ts`, `src/components/settings/sections/llm-provider-section.tsx`, and related settings files.
- Persistent settings: `src/lib/project-store.ts` using Tauri plugin-store `app-state.json`.
- Embeddings: `src/lib/embedding.ts` with separate endpoint/API-key/model config.
- Web search: `src/lib/web-search.ts` with Tavily-specific config.
- Claude Code CLI: `src/lib/claude-cli-transport.ts` plus `src-tauri/src/commands/claude_cli.rs`.
- Prompt-owning business modules: ingest, chat, semantic lint, wikilink enrichment, review sweep, deep research, and research topic optimization.

The strongest reusable piece is `streamChat(config, messages, callbacks, signal, requestOverrides)`. It already normalizes several provider streaming APIs, routes HTTP through the Tauri HTTP plugin, handles cancellation, and supports a local subprocess provider. That is a good seed for a Model Router.

The largest gaps are policy and ownership. The app has no explicit routing policy, no privacy-mode gate before cloud calls, no secure secret storage abstraction, no structured model-call audit log, and no durable link between a generated artifact and the model/prompt/evidence scope that produced it. Business modules build prompts and call `streamChat` directly, so model behavior is spread across the application instead of mediated by a product-level routing service.

## 2. Scope And Method

Read-only audit areas:

- `src/lib/llm-client.ts`
- `src/lib/llm-providers.ts`
- `src/lib/claude-cli-transport.ts`
- `src-tauri/src/commands/claude_cli.rs`
- `src/lib/embedding.ts`
- `src/lib/web-search.ts`
- `src/lib/tauri-fetch.ts`
- `src/lib/project-store.ts`
- `src/stores/wiki-store.ts`
- `src/components/settings/*`
- model-using modules under `src/lib/*` and `src/components/chat/*`

No business code, settings behavior, providers, or tests were modified.

## 3. Current Provider Support

The `LlmConfig.provider` union currently supports:

| Provider key | Transport | Wire shape | Notes |
|---|---|---|---|
| `openai` | HTTPS | OpenAI chat completions | Hardcoded official endpoint. |
| `anthropic` | HTTPS | Anthropic Messages SSE | Hardcoded official endpoint, `x-api-key` auth. |
| `google` | HTTPS | Gemini `streamGenerateContent` SSE | Uses `x-goog-api-key`; encodes model ID into URL. |
| `ollama` | Local HTTP | OpenAI-compatible chat completions | Normalizes base URL and sets same-origin header for Windows/Ollama CORS. |
| `custom` | HTTP/HTTPS | OpenAI chat or Anthropic Messages | User-configured endpoint and `apiMode`. Supports local and cloud-compatible gateways. |
| `minimax` | HTTPS | Anthropic Messages-compatible | Uses MiniMax Anthropic proxy with Bearer auth. |
| `claude-code` | Local subprocess | Claude CLI stream JSON | No API key in app; uses local `claude` binary and user's CLI credentials. |

Provider presets in `src/components/settings/llm-presets.ts` cover official vendors, local endpoints, and many OpenAI-compatible services. Presets populate lower-level `LlmConfig` fields; runtime dispatch still happens through `llm-providers.ts`.

## 4. Text Generation Path

Primary call path:

```text
business module
  -> streamChat(config, messages, callbacks, signal, overrides)
  -> getProviderConfig(config)
  -> getHttpFetch()
  -> provider endpoint
  -> parseStream(line)
  -> callbacks.onToken/onDone/onError
```

`streamChat` currently owns:

- Provider dispatch for normal HTTP providers.
- Special dispatch to Claude Code CLI before HTTP config lookup.
- A 30-minute timeout backstop.
- Abort handling.
- Network error normalization.
- SSE line buffering and provider-specific token parsing.
- Streaming callback invocation.

This is the right location to grow a router, but the current API still exposes raw provider config directly to every business module.

## 5. HTTP And Local Endpoint Behavior

Model, embedding, and web-search HTTP calls should go through `src/lib/tauri-fetch.ts`.

That helper:

- Uses `@tauri-apps/plugin-http` in the desktop webview.
- Falls back to `globalThis.fetch` in Node/Vitest.
- Centralizes generic network error detection across Windows WebView2 and WebKit.
- Avoids per-provider CORS workarounds in business modules.

This is a good reusable transport utility. A future Model Router should keep using it underneath HTTP adapters.

## 6. API Key And Settings Storage

Current persistence:

- `llmConfig`
- `providerConfigs`
- `activePresetId`
- `searchApiConfig`
- `embeddingConfig`
- output/interface preferences

These are stored through `src/lib/project-store.ts`, which calls Tauri plugin-store `load("app-state.json", { autoSave: true })`.

Security gap:

- API keys are persisted as ordinary app state, not through a secure storage abstraction.
- The code separates app settings from the workspace directory, which is good for export safety, but there is no explicit "do not export secrets" policy object.
- There is no central redaction helper for logging model configuration.
- Some error paths include endpoint URLs and response bodies; they should continue to avoid echoing API keys and should be reviewed under a centralized logging policy.

Recommendation: introduce a `SecretStore` abstraction before any large Model Router refactor. It can initially wrap plugin-store for compatibility, then move to OS keychain or Tauri secure storage later.

## 7. Embedding Calls

Embedding is currently separate from `streamChat`.

`src/lib/embedding.ts`:

- Reads `EmbeddingConfig` from `wiki-store`.
- Calls a user-configured embeddings endpoint directly through `getHttpFetch`.
- Sends `{ model, input }` with optional Bearer auth.
- Auto-halves text on likely input-size errors.
- Stores vectors through Rust Tauri LanceDB commands.
- Surfaces the most recent embedding failure to the UI.

This is practical for the current app, but it should become a Model Router task type such as `embedText` or `embedBatch`. Embedding policy matters because embeddings can send private source text to local or cloud endpoints just like chat generation.

## 8. Web Search Calls

`src/lib/web-search.ts` currently supports:

- `provider: "none"`
- `provider: "tavily"`

It calls Tavily through `getHttpFetch`, sends the API key in the JSON request body, and maps results into `{ title, url, snippet, source }`.

Web search is not a model call in the narrow sense, but it is an external data egress path and should sit behind the same privacy/routing policy surface. Deep research currently depends on this path before synthesis.

## 9. Claude Code CLI Transport

Claude Code CLI support is split between:

- `src/lib/claude-cli-transport.ts`
- `src-tauri/src/commands/claude_cli.rs`

The Rust command:

- Detects `claude` on `PATH`.
- Spawns only the `claude` binary, not arbitrary commands.
- Uses `claude -p --output-format stream-json --input-format stream-json --verbose --model <model>`.
- Pipes conversation history through stdin as stream JSON.
- Emits stdout lines back to the frontend with Tauri events.
- Tracks and kills child processes by stream ID.

This is a useful local-provider adapter. It should remain optional and should be modeled as a provider adapter under the future Model Router. Its subprocess stderr and diagnostic behavior should continue to avoid leaking private content outside the local app.

## 10. Prompt Ownership

Prompt construction currently lives in business modules:

| Module | Model use |
|---|---|
| `src/lib/ingest.ts` | Generates source summaries, wiki pages, entities/concepts, and review items. |
| `src/components/chat/chat-panel.tsx` | Builds source-aware chat context and streams answers. |
| `src/lib/deep-research.ts` | Synthesizes Tavily search results into wiki pages, then auto-ingests the result. |
| `src/lib/optimize-research-topic.ts` | Turns review gaps into research topics and search queries. |
| `src/lib/enrich-wikilinks.ts` | Asks the model for JSON link suggestions, then applies deterministic edits. |
| `src/lib/lint.ts` | Runs semantic wiki lint. |
| `src/lib/sweep-reviews.ts` | Uses LLM judgment to resolve stale review items. |

This direct ownership is understandable in a small app, but it makes it hard to enforce:

- Privacy mode.
- Local-only mode.
- Citation/evidence requirements.
- Prompt/version tracking.
- Retry and fallback policy.
- Per-task model selection.
- Structured output validation.

Recommendation: keep prompt templates close to their domain modules, but move execution through task-specific Model Router methods such as `generateWikiPages`, `answerQuestion`, `judgeReviewItems`, `suggestWikilinks`, `synthesizeResearch`, and `embedText`.

## 11. Local Model Support

The codebase already supports local-first model usage through:

- Ollama via OpenAI-compatible `/v1/chat/completions`.
- Custom local endpoints such as LM Studio, llama.cpp server, LocalAI, vLLM, or any OpenAI-compatible service.
- Custom Anthropic Messages-compatible endpoints.
- Claude Code CLI as a local subprocess bridge that uses external CLI credentials.
- User-configured embedding endpoints.

This is aligned with the product goal. The missing piece is a central policy that can require local-only routing for sensitive workspaces.

## 12. Current Tests

Relevant tests already exist for:

- Provider URL/body/header behavior in `llm-client` and `llm-providers`.
- Endpoint normalization.
- Tauri fetch fallback behavior.
- Embedding behavior, including real-LLM gated tests.
- Ingest prompt parsing and real-LLM gated tests.
- Wikilink enrichment, lint, sweep review, and research topic behavior.

This is enough coverage to refactor carefully, but the future router should add tests for:

- Provider selection policy.
- Secret redaction.
- Local-only privacy enforcement.
- Task-specific model routing.
- Cloud-call denial paths.
- Structured model-call trace records that do not store private content unless allowed.

## 13. Target Model Router Shape

Add an application-level `ModelRouter` boundary that owns model execution policy.

Suggested responsibilities:

- Resolve a task type to a model provider, endpoint, model ID, and transport.
- Enforce workspace privacy mode before any external call.
- Route text generation, structured JSON generation, embeddings, reranking, summarization, extraction, and research synthesis.
- Centralize retries, timeouts, aborts, and error normalization.
- Redact secrets and private content from logs.
- Emit local trace metadata for review/debugging.
- Support local and cloud providers without changing business modules.
- Keep advanced engines optional.

Suggested task API:

```ts
modelRouter.generateText(task, messages, options)
modelRouter.generateJson(task, schema, messages, options)
modelRouter.embedText(task, input, options)
modelRouter.embedBatch(task, inputs, options)
modelRouter.webSearch(task, query, options)
modelRouter.detectCapabilities(provider)
```

Initial task names:

- `ingest.summarizeSource`
- `ingest.generateWikiPages`
- `review.generateItems`
- `review.judgeStaleItems`
- `qa.answerWithCitations`
- `wiki.suggestLinks`
- `lint.semantic`
- `research.optimizeTopic`
- `research.synthesize`
- `retrieval.embedChunk`
- `retrieval.embedQuery`

## 14. Recommended Refactor Path

1. Introduce shared model task types and router interfaces without changing behavior.
2. Wrap current `streamChat`, embedding, and web search functions behind router adapters.
3. Add a privacy policy object with `local_only`, `allow_cloud_models`, `allow_web_search`, and `allow_external_embeddings`.
4. Add a redaction helper and model-call trace metadata type.
5. Migrate one low-risk caller first, such as `optimizeResearchTopic` or semantic lint.
6. Migrate ingest and chat only after router tests cover denial paths and structured output validation.
7. Move API keys behind `SecretStore` before implementing export/backup features.

## 15. Risks

| Risk | Severity | Notes |
|---|---:|---|
| Cloud calls can receive private workspace content without a central policy gate | High | Business modules call `streamChat` directly today. |
| API keys are ordinary plugin-store values | High | Better than workspace files for export, but not a secure storage abstraction. |
| Prompt behavior is distributed | Medium | Makes generated artifact provenance and citation requirements hard to enforce. |
| Embeddings bypass text-generation router | Medium | Embeddings can leak full source chunks to external endpoints. |
| Web search is mixed into deep research | Medium | Needs explicit user/workspace permission because it contacts external services. |
| Provider preset model IDs drift over time | Medium | Current presets are useful but should eventually be data/versioned rather than hardcoded UI constants. |
| Claude CLI subprocess support has separate behavior | Low-Medium | Safe shape currently, but should become a normal provider adapter. |

## 16. Follow-up Recommendations

The next task should generate `docs/REFACTOR_PLAN.md` using:

- `docs/AUDIT_LLM_WIKI.md`
- `docs/BUILD_AUDIT.md`
- `docs/DATA_MODEL_AUDIT.md`
- `docs/MODEL_CALL_AUDIT.md`
- `docs/PRD.md`
- `docs/TECH_ARCHITECTURE.md`

Do not implement feature code until the refactor plan is reviewed.

