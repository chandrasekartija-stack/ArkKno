# LLM Wiki Codebase Audit

**Audit date:** 2026-04-26
**Branch:** `codex/import-arkkno-source`
**Scope:** Read-only Phase 1 audit of the imported ArkKno / LLM Wiki source.
**Output:** Baseline map for refactor planning. No product features were implemented.

## Executive Summary

The imported codebase is a compact local desktop knowledge-base app built with React, Vite, Tauri 2, TypeScript, Rust, file-backed Markdown, Tauri plugin-store, a local clip server, and optional LanceDB vector search.

The code already matches several desired directions:

- It is local-first by default.
- The primary user data model is file-first: Markdown, JSON, source files, and local vector data.
- It supports a desktop app, local workspace directory, browser clipping, imported files, source summaries, wiki pages, review items, chat, deep research, and optional embeddings.
- It has a single HTTP streaming abstraction for most LLM providers and a subprocess transport for Claude Code CLI.
- It already has meaningful tests around parsing, ingestion, search, embeddings, paths, review behavior, and provider wiring.

The biggest gap is that the current data model is still LLM Wiki's original loose file model, not the target product's evidence-first model. It has `raw/sources` and generated `wiki/*` pages, but it does not yet have explicit `SourceDraft`, `Source`, `Evidence`, `Chunk`, `SourcePack`, `ResearchRun`, or durable citation IDs. Summaries and wiki pages can cite source filenames, but answers cannot reliably trace claims back to paragraph/page/timestamp-level evidence.

The second gap is model routing. Most model calls pass through `src/lib/llm-client.ts`, which is a useful starting point, but model configuration, provider-specific behavior, API keys, embeddings, web search, Claude CLI, and downstream business modules are not yet organized behind a product-level `ModelRouter` boundary.

The third gap is privacy/security hardening around secrets and local HTTP clip ingestion. API keys are stored through Tauri plugin-store, not a dedicated secure storage abstraction. The clip server listens on `127.0.0.1:19827` with permissive CORS for the extension workflow. That is practical, but it should be reviewed before treating web clipping as a hardened ingestion boundary.

## Repository Shape

Top-level structure:

```text
.
+-- src/                 React frontend and TypeScript business logic
+-- src-tauri/           Rust Tauri shell, filesystem, parser, vector, clip server, Claude CLI commands
+-- extension/           Manifest V3 browser clipper
+-- docs/                Codex product and architecture docs
+-- assets/              README/product images
+-- package.json         Vite/React scripts and dependencies
+-- README.md            Upstream LLM Wiki docs
```

Package scripts:

```json
{
  "dev": "vite",
  "typecheck": "tsc --build --pretty",
  "build": "npm run typecheck && vite build",
  "preview": "vite preview",
  "test": "npm run test:mocks && npm run test:llm",
  "test:mocks": "vitest run --exclude='**/*.real-llm.test.ts'",
  "test:llm": "vitest run real-llm --no-file-parallelism --reporter=verbose",
  "tauri": "tauri"
}
```

Important Rust dependencies include Tauri 2, `tauri-plugin-store`, `tauri-plugin-http`, `tiny_http`, `pdfium-render`, `calamine`, `docx-rs`, `lancedb`, Arrow, Tokio, and `which`.

## Current Technical Stack

Frontend:

- React 19 + TypeScript.
- Vite 8.
- Zustand for application stores.
- Milkdown for Markdown editing.
- Sigma / Graphology for graph visualization.
- i18next for localization.
- Vitest and fast-check for tests.

Desktop/native:

- Tauri 2.
- Rust filesystem commands in `src-tauri/src/commands/fs.rs`.
- Project creation/opening in `src-tauri/src/commands/project.rs`.
- LanceDB vector storage in `src-tauri/src/commands/vectorstore.rs`.
- Local HTTP clip server in `src-tauri/src/clip_server.rs`.
- Claude CLI subprocess bridge in `src-tauri/src/commands/claude_cli.rs`.

Extension:

- Chrome Manifest V3 popup extension.
- Uses Readability and Turndown in `extension/popup.js`.
- Sends clipped Markdown to `http://127.0.0.1:19827/clip`.

## Current User Data Layout

New project creation in `src-tauri/src/commands/project.rs` creates:

```text
{workspace}/
+-- raw/
|   +-- sources/
|   +-- assets/
+-- wiki/
|   +-- entities/
|   +-- concepts/
|   +-- sources/
|   +-- queries/
|   +-- comparisons/
|   +-- synthesis/
+-- schema.md
+-- purpose.md
+-- wiki/index.md
+-- wiki/log.md
+-- wiki/overview.md
+-- .obsidian/
```

Runtime metadata is stored under:

```text
{workspace}/.llm-wiki/
+-- project.json
+-- review.json
+-- conversations.json
+-- chats/{conversationId}.json
+-- ingest-queue.json
+-- lancedb/
```

This is a good local-first base. The missing layer is a first-class metadata schema for `Source`, `Evidence`, `Chunk`, `Entity`, `Relation`, `Project`, `SourcePack`, and `ResearchRun`.

## Current Data Concepts vs Target Concepts

| Target concept | Current equivalent | Gap |
|---|---|---|
| Workspace | Project directory opened by Tauri | Good base, but no versioned workspace manifest beyond `.llm-wiki/project.json`. |
| SourceDraft | Imported file before ingest, clip request, pending queue item | Not explicit. Import/clip inputs flow straight to files and queue tasks. |
| Source | Files under `raw/sources` plus generated `wiki/sources/*.md` | No durable `source_id`, metadata JSON, ingest status, or evidence manifest. |
| Evidence | None explicit | Biggest missing piece. No paragraph/page/timestamp/table/image evidence IDs. |
| Chunk | Markdown chunks in `src/lib/text-chunker.ts`; LanceDB rows | Retrieval chunks exist, but are embedding implementation details, not auditable evidence units. |
| WikiPage | Markdown files under `wiki/*` | Good base. Frontmatter is loosely parsed by regex/string helpers. |
| Entity | Files under `wiki/entities` | Generated as Markdown, not represented as structured reviewable entity records. |
| Relation | Wikilinks and graph edges parsed from Markdown | No explicit relation object or review workflow. |
| Project | Workspace and `.llm-wiki/project.json` identity | Good base, but "Project" in target product also means user-defined research workspace/topic. |
| SourcePack | None | Needed for scoped Q&A and research. |
| ResearchRun | `ResearchTask` in Zustand plus saved `wiki/queries/*.md` | Not durable as traceable plan/steps/retrieval/citation workflow. |
| ReviewQueue | Zustand review store + `.llm-wiki/review.json` | Good seed, but statuses are boolean resolved/unresolved, not pending/approved/rejected/needs-regeneration. |

## Frontend Entry Points

Primary app setup:

- `src/main.tsx` mounts React.
- `src/App.tsx` initializes settings, last project, update check, auto-save, clip watcher, project switching, ingest queue restoration, review loading, and chat loading.

Main UI:

- `src/components/layout/app-layout.tsx`
- `src/components/layout/icon-sidebar.tsx`
- `src/components/layout/sidebar-panel.tsx`
- `src/components/layout/content-area.tsx`

Major views:

- Wiki editor: `src/components/editor/wiki-editor.tsx`
- Sources/imports: `src/components/sources/sources-view.tsx`
- Chat/Q&A: `src/components/chat/chat-panel.tsx`
- Search: `src/components/search/search-view.tsx`
- Graph: `src/components/graph/graph-view.tsx`
- Review: `src/components/review/review-view.tsx`
- Lint: `src/components/lint/lint-view.tsx`
- Settings: `src/components/settings/settings-view.tsx`

Stores:

- `src/stores/wiki-store.ts` holds active project, file tree, selected file, LLM config, search config, embedding config, output language, and active view.
- `src/stores/chat-store.ts` holds conversations and messages.
- `src/stores/review-store.ts` holds generated review items.
- `src/stores/research-store.ts` holds in-memory deep research tasks.
- `src/stores/activity-store.ts` holds ingest/activity status.

## Tauri / Native Entry Points

Tauri command registration lives in `src-tauri/src/lib.rs`.

Registered native command groups:

- Filesystem and parsing: `commands::fs::*`
- Project create/open: `commands::project::*`
- Vector store: `commands::vectorstore::*`
- Claude CLI transport: `commands::claude_cli::*`
- Clip server status: `clip_server_status`

Filesystem command surface:

- `read_file`
- `write_file`
- `list_directory`
- `copy_file`
- `copy_directory`
- `preprocess_file`
- `delete_file`
- `find_related_wiki_pages`
- `create_directory`
- `file_exists`

The filesystem command layer is powerful and intentionally generic. Future refactors should avoid letting product code call these primitives directly for source/evidence writes. Introduce domain services first, then keep raw FS commands as implementation details.

## Browser Extension / Clip Flow

The browser extension flow is:

1. `extension/popup.js` connects to `http://127.0.0.1:19827/status`.
2. It loads projects from `/projects` or `/project`.
3. It injects `Readability.js` and `Turndown.js` into the active page.
4. It extracts article HTML and converts it to Markdown.
5. It POSTs `{ title, url, content, projectPath }` to `/clip`.
6. `src-tauri/src/clip_server.rs` writes a Markdown file to `raw/sources`.
7. The frontend clip watcher polls pending clips and enqueues ingest.

This is a strong Karakeep-style capture seed, but it currently preserves only readable Markdown plus URL metadata. The target architecture should preserve original HTML, screenshot, extracted images, PDF snapshot when available, metadata, and an ingest log before any generation.

## Ingestion Pipeline

Core files:

- `src/components/sources/sources-view.tsx`
- `src/lib/ingest-queue.ts`
- `src/lib/ingest.ts`
- `src/lib/ingest-cache.ts`
- `src/lib/project-mutex.ts`
- `src-tauri/src/commands/fs.rs`
- `src-tauri/src/clip_server.rs`

Current file import flow:

1. User selects files/folders in `SourcesView`.
2. Native dialog returns paths.
3. Files are copied into `raw/sources`.
4. `preprocessFile` may extract/cache text for PDF/Office formats.
5. `enqueueIngest` persists tasks in `.llm-wiki/ingest-queue.json`.
6. `processNext` calls `autoIngest`.
7. `autoIngest` reads source content, schema, purpose, index, overview.
8. Stage 1 LLM analysis is generated.
9. Stage 2 LLM generation emits `---FILE:` and optional `---REVIEW:` blocks.
10. Parser writes generated Markdown under `wiki/*`.
11. Review blocks are pushed into the review store.
12. Optional embeddings are generated for written pages.
13. Ingest cache is updated when there are no hard write failures.

Strengths:

- Queue is persisted per project.
- Project identity is stable via `.llm-wiki/project.json`.
- There is a per-project lock to serialize conflicting ingest writes.
- Parser has guards for CRLF, unclosed blocks, fenced code markers, unsafe paths, and wrong-language output.
- Partial filesystem write failures skip cache persistence.
- Cancellation and project-switch stale-context guards exist.

Gaps:

- There is no explicit `SourceDraft -> Source` normalization boundary.
- Raw evidence preservation is incomplete. Imported files are copied, but no source metadata manifest, ingest log, original HTML snapshot, screenshot, PDF snapshot, image extraction manifest, or immutable evidence record is created.
- `autoIngest` truncates source content at 50,000 characters before model analysis. That is acceptable for generation, but not acceptable as an evidence model unless raw evidence and chunk/evidence metadata are persisted separately.
- Generated pages are immediately written to canonical `wiki/*` paths. There is no pending review state for generated pages before they enter the knowledge base.
- Review items are generated by prompt format, not derived from structured ingest artifacts.

## Wiki Generation Logic

Main logic lives in `src/lib/ingest.ts`.

Generation prompts create:

- `wiki/sources/{sourceBaseName}.md`
- `wiki/entities/*.md`
- `wiki/concepts/*.md`
- `wiki/index.md`
- `wiki/log.md`
- `wiki/overview.md`
- optional review blocks

Important implementation details:

- `parseFileBlocks` rejects unsafe paths and only allows `wiki/` output.
- `writeFileBlocks` merges `sources: [...]` frontmatter on content pages.
- `wiki/log.md` is appended, while index/overview are overwritten.
- A fallback source summary page is created when the LLM misses one.
- Language guard can drop individual generated pages when the target language does not match.

Refactor direction:

- Keep this as a generation engine, but do not make it the source of truth.
- Add an ingestion domain layer that creates `Source` and `Evidence` records before prompt generation.
- Stage generated pages as `ReviewQueue` items or drafts when human-in-the-loop mode is enabled.
- Replace ad hoc frontmatter regex handling with a structured frontmatter parser before expanding source/evidence metadata.

## Model Call Logic

Core files:

- `src/lib/llm-client.ts`
- `src/lib/llm-providers.ts`
- `src/lib/claude-cli-transport.ts`
- `src-tauri/src/commands/claude_cli.rs`
- `src/lib/embedding.ts`
- `src/lib/web-search.ts`

Current provider support:

- OpenAI chat completions.
- Anthropic Messages.
- Google Gemini SSE.
- Ollama OpenAI-compatible endpoint.
- MiniMax Anthropic-compatible endpoint.
- Custom OpenAI-compatible or Anthropic-compatible endpoint.
- Claude Code CLI subprocess transport.

Strengths:

- Most chat model calls go through `streamChat`.
- Provider-specific URL/header/body/stream parsing is centralized in `llm-providers.ts`.
- Tauri HTTP plugin is used to avoid browser CORS issues.
- Claude Code CLI is isolated as a subprocess transport.
- Request override translation is provider-specific.

Gaps:

- There is no product-level `ModelRouter` abstraction yet. `streamChat`, embedding fetches, web search calls, and Claude CLI are related but not modeled as one routing layer.
- API keys live in LLM config and plugin-store persistence paths, not a secure storage abstraction.
- Business modules call `streamChat` directly. Target rule says business modules should go through Model Router.
- Embeddings call endpoints directly from `src/lib/embedding.ts` using `getHttpFetch`.
- Web search calls Tavily directly from `src/lib/web-search.ts`.

Recommended boundary:

```text
ModelRouter
+-- chat(request)
+-- embed(request)
+-- search(request)
+-- transcribe(request)
+-- summarize(request)
+-- privacy policy enforcement
```

Then route ingest, chat Q&A, deep research, lint, review sweep, embeddings, and future video/audio flows through that boundary.

## Retrieval and Q&A

Core files:

- `src/components/chat/chat-panel.tsx`
- `src/lib/search.ts`
- `src/lib/embedding.ts`
- `src/lib/wiki-graph.ts`
- `src/lib/graph-relevance.ts`
- `src/lib/context-budget.ts`

Current Q&A flow:

1. User sends chat message.
2. If greeting, retrieval is skipped.
3. Otherwise `searchWiki` searches `wiki/*` and `raw/sources`.
4. Optional embedding search is fused with token search via reciprocal rank fusion.
5. Graph expansion adds related pages.
6. Pages are budgeted by context window.
7. Model is instructed to answer only from numbered pages and emit hidden `<!-- cited: ... -->`.
8. UI can show references based on selected pages.

Strengths:

- Retrieval is source-grounded at the page level.
- The model is instructed to say when evidence is insufficient.
- Context budgeting is explicit and tested.
- Vector search is optional and local.

Gaps:

- Citations point to numbered wiki pages, not evidence IDs.
- Search over `raw/sources` can return raw files, but answers are still assembled from file/page content without stable evidence units.
- No citation validation step exists after model response.
- Hidden citation comments are model-produced and not guaranteed to be faithful.
- There is no `SourcePack` concept for scoped Q&A.

Target refactor:

- Retrieval should return `EvidenceRef[]` and `ChunkRef[]`, not only page paths.
- Chat responses should cite `{source_id, evidence_id, chunk_id, path/url, locator}`.
- A citation validator should verify that cited evidence actually appeared in the retrieval context.

## Deep Research Workflow

Core files:

- `src/lib/deep-research.ts`
- `src/stores/research-store.ts`
- `src/components/layout/research-panel.tsx`
- `src/components/review/review-view.tsx`
- `src/lib/web-search.ts`

Current flow:

1. Review item or user action queues a `ResearchTask`.
2. Tavily search runs for one or more queries.
3. Results are deduplicated by URL.
4. LLM synthesizes a wiki query page with `[N]` references.
5. Result is saved to `wiki/queries`.
6. Saved research result is auto-ingested to generate entities/concepts/cross-links.

Strengths:

- Deep research is already a multi-step workflow, not only chat.
- Web results are saved into a generated page with references.
- Review items can trigger research with search queries.

Gaps:

- `ResearchTask` is in-memory Zustand state only, except for the final generated page.
- The research plan, sub-questions, retrieval steps, intermediate notes, gap detection, and citation validation are not persisted.
- Web result pages are referenced by URL, but raw webpage evidence is not preserved locally before synthesis.
- No user-review status exists for the research run itself.

Target refactor:

- Introduce durable `ResearchRun` records under `.llm-wiki/research-runs/{run_id}.json`.
- Preserve web search results and fetched raw evidence before synthesis.
- Make report generation and wiki write-back explicit reviewable steps.

## Review Workflow

Core files:

- `src/stores/review-store.ts`
- `src/components/review/review-view.tsx`
- `src/lib/persist.ts`
- `src/lib/sweep-reviews.ts`
- `src/lib/review-utils.ts`

Current review item fields:

- `id`
- `type`
- `title`
- `description`
- `sourcePath`
- `affectedPages`
- `searchQueries`
- `options`
- `resolved`
- `resolvedAction`
- `createdAt`

Strengths:

- Review items persist to `.llm-wiki/review.json`.
- Ingest can generate review items.
- Review UI can create pages, save query pages, open pages, delete pages, or queue deep research.
- Duplicate pending reviews are merged by type and normalized title.

Gaps:

- Status model is binary resolved/unresolved, not pending/approved/rejected/needs-regeneration.
- Generated wiki pages are not review items by default.
- Entity/relation/chunk/summary review is not structured.
- Manual edits are not recorded as audit events.

Target refactor:

- Replace `resolved: boolean` with explicit `status`.
- Add review item kinds for `generated_page`, `summary`, `entity`, `relation`, `chunk`, `research_run`, and `citation`.
- Add `created_by`, `reviewed_by`, `decision_at`, and optional `diff` fields.

## Storage and Persistence

Current storage:

- Portable project content: Markdown and copied raw files.
- App/project metadata: `.llm-wiki/*.json`.
- Vector index: `.llm-wiki/lancedb`.
- Global recent projects and settings: Tauri plugin-store.

Strengths:

- File-first content is good for export and Obsidian compatibility.
- `.llm-wiki/project.json` gives stable project identity.
- Queue and chat persistence are already local.

Gaps:

- No SQLite metadata store yet. That is acceptable short-term, but the evidence-first model needs queryable metadata.
- Frontmatter and JSON schemas are not versioned.
- There is no export manifest describing all files and metadata.
- API keys should not be included in exports, but there is no export flow yet.

Recommended storage direction:

```text
{workspace}/
+-- raw/
|   +-- sources/
|   +-- evidence/
+-- wiki/
+-- .llm-wiki/
|   +-- workspace.json
|   +-- metadata.sqlite
|   +-- ingest-logs/
|   +-- research-runs/
|   +-- review.json
|   +-- lancedb/
+-- exports/
```

SQLite should be local and optional only in the sense that it is bundled into the desktop app, not an external service.

## Security and Privacy Observations

Good existing controls:

- LLM HTTP calls are centralized enough to be refactorable.
- Claude Code CLI avoids direct API key handling when the user already has CLI auth.
- Ingest parser rejects unsafe LLM-generated write paths.
- Vector page IDs are validated before filter usage.
- Project switching has stale-context guards for ingest.

Risks / gaps:

- API keys are application state, not routed through a secure storage abstraction.
- `tauri.conf.json` allows broad `connect-src 'self' https: http:` and asset scope `["**"]`; this may be practical during development, but should be reviewed before hardening.
- Local clip server uses permissive CORS and accepts POSTs from localhost-accessible contexts.
- Generic `write_file` and `delete_file` native commands accept arbitrary paths from the frontend. Product code should move toward domain-specific commands for workspace-scoped source/evidence/wiki operations.
- Logs include endpoint URLs and operational details. Care is needed to avoid private content and keys.

## Test Coverage Observed

The project already has a large test surface under `src/lib` and `src/stores`, including:

- Provider and Claude CLI transport tests.
- Ingest parser, prompt, scenario, queue, and real-LLM tests.
- Embedding unit and real-LLM tests.
- Search and RRF tests.
- Context budget tests.
- Path, language detection, output language, reset state, mutex, review, source merge, source delete, wiki cleanup, and page delete tests.

Recommended audit follow-up:

- Keep real-LLM tests gated from default local validation.
- Add future tests around `SourceDraft -> Source`, evidence ID generation, citation validation, and review status transitions before implementing those features.

## Reusable Modules

Good candidates to preserve:

- `src/lib/llm-client.ts` and `src/lib/llm-providers.ts` as provider adapter seeds.
- `src/lib/claude-cli-transport.ts` plus Rust `claude_cli.rs` for local CLI provider support.
- `src/lib/ingest-queue.ts` for durable per-project queue mechanics.
- `src/lib/project-identity.ts` for stable workspace identity.
- `src/lib/text-chunker.ts` for retrieval chunking.
- `src/lib/search.ts` for hybrid lexical/vector retrieval.
- `src/lib/embedding.ts` and `vectorstore.rs` for optional local vector search.
- `src/lib/wiki-cleanup.ts`, `sources-merge.ts`, and `wiki-page-delete.ts` for deletion/source cleanup.
- `src-tauri/src/commands/fs.rs` parsers for PDF/Office extraction.
- `extension/popup.js` as a simple browser capture starting point.

## Modules Needing Refactor Before Product Expansion

High priority:

- `src/lib/ingest.ts`: too much responsibility. Split into source normalization, evidence preservation, prompt generation, generation parsing, draft write/review, and embedding scheduling.
- `src/components/chat/chat-panel.tsx`: retrieval assembly and UI behavior are coupled. Move Q&A retrieval orchestration into a service.
- `src/lib/deep-research.ts`: make research durable and traceable.
- `src/stores/wiki-store.ts`: separates UI state and config poorly for future privacy/model routing.
- `src/lib/web-search.ts`: route through ModelRouter/tool router and evidence preservation.
- `src/lib/embedding.ts`: route through ModelRouter/embed API and evidence/chunk store.

Medium priority:

- `src-tauri/src/commands/fs.rs`: split file parsing, tree listing, copy/delete, and source-related commands.
- `src-tauri/src/clip_server.rs`: introduce request auth/token or extension handshake and richer source draft creation.
- `src/components/review/review-view.tsx`: move review actions into a review service.
- `src/lib/persist.ts`: define versioned schemas and migration paths.

## Proposed Refactor Entry Points

### Workspace

Add a `WorkspaceService` responsible for:

- Opening/creating workspace manifests.
- Validating directory layout.
- Loading versioned metadata.
- Export/backup manifest generation.

Start from:

- `src/lib/project-identity.ts`
- `src-tauri/src/commands/project.rs`
- `src/App.tsx`

### Source and Evidence Store

Add a `SourceService` and `EvidenceStore` responsible for:

- Creating `SourceDraft` from file import, web clip, future video/audio/chat links.
- Preserving raw evidence before generation.
- Assigning `source_id` and `evidence_id`.
- Writing ingest logs.
- Creating retrieval chunks with source/evidence traceability.

Start from:

- `src/components/sources/sources-view.tsx`
- `src/lib/ingest-queue.ts`
- `src/lib/ingest.ts`
- `src-tauri/src/clip_server.rs`
- `src-tauri/src/commands/fs.rs`

### Model Router

Add `src/lib/model-router/` with:

- Chat adapter.
- Embedding adapter.
- Search adapter.
- Privacy policy gate.
- Secure secret retrieval.
- Provider capability registry.

Start from:

- `src/lib/llm-client.ts`
- `src/lib/llm-providers.ts`
- `src/lib/embedding.ts`
- `src/lib/web-search.ts`
- `src/lib/claude-cli-transport.ts`

### Review Console

Expand the review model to cover:

- Generated summaries.
- Extracted entities.
- Relations.
- Chunks.
- Evidence records.
- Generated wiki drafts.
- Research outputs.

Start from:

- `src/stores/review-store.ts`
- `src/components/review/review-view.tsx`
- `src/lib/persist.ts`

### Q&A Pipeline

Add a retrieval service that returns:

```ts
interface RetrievedEvidence {
  sourceId: string
  evidenceId: string
  chunkId?: string
  sourcePath?: string
  url?: string
  locator?: string
  text: string
  score: number
}
```

Then make chat answer from this structure and validate citations before display.

Start from:

- `src/components/chat/chat-panel.tsx`
- `src/lib/search.ts`
- `src/lib/embedding.ts`
- `src/lib/context-budget.ts`

### Research Runs

Add durable `ResearchRun` records:

- Goal.
- Plan.
- Source scope / SourcePack.
- Sub-questions.
- Retrieval events.
- Intermediate notes.
- Gap detection.
- Synthesis.
- Citation validation.
- Review status.
- Wiki write-back.

Start from:

- `src/lib/deep-research.ts`
- `src/stores/research-store.ts`
- `src/components/layout/research-panel.tsx`

## Recommended Next Task

The next task should be a refactor plan, not feature development:

```text
Phase: Phase 1
Task ID: P1-T002
Title: Create refactor plan for Source/Evidence/ModelRouter architecture
Output: docs/REFACTOR_PLAN.md
Scope:
  - Define target local workspace schema.
  - Define SourceDraft, Source, Evidence, Chunk, WikiPage, ReviewItem, ResearchRun records.
  - Identify minimal migration path from current raw/sources + wiki files.
  - Keep R2R, RAGFlow, ArchiveBox, Postgres, Docker, Redis, Neo4j, Qdrant, Milvus, and Elasticsearch optional.
```

Do not implement product features until `docs/REFACTOR_PLAN.md` exists and has been reviewed.



