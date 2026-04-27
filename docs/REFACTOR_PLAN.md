# Refactor Plan

**Task ID:** P1-T005
**Phase:** Phase 1 - Base Code Audit
**Track:** Track A - Core Architecture
**Title:** Generate refactor plan
**Plan date:** 2026-04-27
**Branch:** `codex/import-arkkno-source`
**Inputs:** `AUDIT_LLM_WIKI.md`, `BUILD_AUDIT.md`, `DATA_MODEL_AUDIT.md`, `MODEL_CALL_AUDIT.md`, `PRD.md`, `TECH_ARCHITECTURE.md`

## 1. Recommendation

Continue based on the current LLM Wiki / ArkKno codebase.

The imported codebase is a strong base for the target product because it already provides:

- A local desktop app with React, TypeScript, Vite, Tauri 2, and Rust.
- A file-first workspace with `raw/`, `wiki/`, Markdown pages, JSON state, and local assets.
- Existing browser clipping, file import, wiki generation, chat, review, search, graph, deep research, and optional vector search.
- A useful model-call abstraction for streamed text generation.
- Enough tests to refactor in small, reviewable steps.

Do not replace the app with a new heavy service stack. The correct path is additive refactoring: introduce stable domain boundaries and metadata beside the current files, migrate callers gradually, and preserve compatibility with existing workspaces.

## 2. Product Direction Guardrails

The refactor must keep the product as:

- A local-first personal AI knowledge base.
- Evidence-first, preserving raw sources before generation.
- File-first, using Markdown, JSON, JSONL, SQLite, HTML, PNG/JPG, PDF, and portable local files.
- Human-in-the-loop for generated summaries, chunks, entities, relations, citations, and research outputs.
- Model-agnostic through a Model Router.
- Connector-based, normalizing every input into `SourceDraft` and then `Source`.
- Exportable, backup-friendly, and migration-friendly.

The refactor must not make these default dependencies:

- Docker
- Postgres
- Redis
- Neo4j
- Qdrant
- Milvus
- Elasticsearch
- RAGFlow
- R2R
- ArchiveBox

Those may be optional advanced engines later.

## 3. First Refactor Phase Goal

Phase 2 should build the minimum architecture foundation needed before feature work:

```text
shared domain types
  -> workspace manifest
  -> source/evidence metadata
  -> model router boundary
  -> review-state vocabulary
  -> citation-ready retrieval contract
```

This phase should not attempt a complete product rewrite. It should make the current code safer to extend by adding stable identities, manifests, and adapter boundaries.

## 4. Core Modules To Add First

### 4.1 Shared Domain Types

Add TypeScript domain types for:

- `Workspace`
- `SourceDraft`
- `Source`
- `Evidence`
- `Chunk`
- `WikiPage`
- `Entity`
- `Relation`
- `Project`
- `SourcePack`
- `ResearchRun`
- `ReviewItem`
- `Job`
- `Citation`
- `ModelTask`

Minimum scope:

- Type definitions only.
- Stable ID naming conventions.
- Runtime-safe enums for statuses and privacy modes.
- Index exports.
- Focused tests for ID/status helper behavior if helpers are added.

Recommended path:

```text
src/domain/
  ids.ts
  workspace.ts
  source.ts
  evidence.ts
  wiki.ts
  graph.ts
  review.ts
  research.ts
  model.ts
  index.ts
```

Do not wire these types through the whole app in the first task. Land the vocabulary first.

### 4.2 Workspace Manifest

Add an additive workspace manifest under `.llm-wiki/`.

Recommended file:

```text
{workspace}/.llm-wiki/workspace.json
```

Minimum fields:

- `workspace_id`
- `schema_version`
- `created_at`
- `updated_at`
- `app_version`
- `paths`
- `privacy`
- `features`
- `migration_log`

Minimum behavior:

- New workspaces get the manifest.
- Existing workspaces can open without the manifest.
- First open can create a manifest without rewriting raw evidence.
- Manifest creation is idempotent.

Do not remove existing `schema.md`, `purpose.md`, `.obsidian/`, `raw/`, or `wiki/` layout.

### 4.3 Source And Evidence Metadata Layer

Add a metadata layer without changing existing raw source files.

Recommended files:

```text
{workspace}/.llm-wiki/sources.jsonl
{workspace}/.llm-wiki/evidence.jsonl
{workspace}/.llm-wiki/chunks.jsonl
{workspace}/.llm-wiki/ingest-log.jsonl
```

SQLite can be introduced later or in parallel if the first implementation needs indexed queries. For the first landing step, JSONL is easier to inspect, export, and back up.

Minimum `Source` behavior:

- Generate stable `source_id`.
- Link to original file path under `raw/sources`.
- Preserve original locator, media type, capture time, title, and current status.
- Record ingest failures without deleting raw files.

Minimum `Evidence` behavior:

- Generate stable `evidence_id`.
- Link to `source_id`.
- Store type, text or path, location, and verification status.
- Support paragraph/file-level evidence first; page/timestamp/table/image evidence can follow.

Do not attempt full ArchiveBox-grade preservation in the first task. Preserve the current files and add metadata around them.

### 4.4 Model Router Boundary

Introduce `ModelRouter` as a boundary around existing model calls.

Recommended path:

```text
src/model-router/
  types.ts
  router.ts
  adapters/
    stream-chat-adapter.ts
    embedding-adapter.ts
    web-search-adapter.ts
    claude-cli-adapter.ts
  privacy-policy.ts
  redaction.ts
  index.ts
```

Minimum behavior:

- Wrap current `streamChat` without changing provider behavior.
- Wrap current embedding and web-search calls as separate task types.
- Add task names and metadata.
- Add privacy policy checks before cloud, web-search, or external embedding calls.
- Add tests for local-only denial paths.
- Add redaction helpers for config/log metadata.

Do not migrate ingest and chat first. Start with a low-risk caller such as semantic lint or research topic optimization.

### 4.5 Review Status Vocabulary

Current review state is useful but too loose for target workflows.

Add statuses:

- `pending`
- `approved`
- `rejected`
- `needs_regeneration`
- `resolved`

Minimum behavior:

- Define status vocabulary and migration mapping.
- Keep current UI working.
- Do not force all generated content through review in the first task.

### 4.6 Citation Contract

Add types and helper validation for citations.

Minimum fields:

- `citation_id`
- `source_id`
- `evidence_id`
- `chunk_id`
- `workspace_path` or source-relative path
- `url`
- `location`
- `quote` or `snippet`
- `validation_status`

Minimum behavior:

- Validate that generated citations refer to known evidence IDs once evidence metadata exists.
- When evidence is missing, return uncertainty rather than inventing IDs.

Do not retrofit every current chat answer immediately. Create the contract, then migrate Q&A after source/evidence metadata is available.

## 5. Modules To Avoid Changing In The First Refactor Phase

Avoid large changes to:

- Visual layout and navigation.
- Milkdown editor internals.
- Graph rendering.
- Full deep research UI.
- Browser extension UX.
- Rust parser/preprocess internals.
- LanceDB Rust vector implementation.
- Release workflows.
- Provider preset catalog, except where needed to route through the new boundary.
- Existing raw source file layout.
- Existing generated wiki file layout.

These areas are valuable but not the first bottleneck. The first bottleneck is identity, metadata, policy, and evidence traceability.

## 6. Recommended Directory Structure

Keep the current app structure for now. Add new architecture modules inside `src/` and `.llm-wiki/` rather than moving the whole repository.

Recommended source additions:

```text
src/domain/
src/workspace/
src/source-store/
src/evidence-store/
src/model-router/
src/citations/
src/migrations/
```

Recommended workspace additions:

```text
{workspace}/.llm-wiki/
  workspace.json
  sources.jsonl
  evidence.jsonl
  chunks.jsonl
  citations.jsonl
  ingest-log.jsonl
  review.json
  conversations.json
  chats/
  lancedb/
```

Keep existing user-facing content:

```text
{workspace}/raw/
{workspace}/wiki/
{workspace}/schema.md
{workspace}/purpose.md
{workspace}/.obsidian/
```

Future optional structure:

```text
connectors/
adapters/
optional-engines/
```

Only create those once real plugin/connector tasks need them.

## 7. Data Model Landing Strategy

Use an additive, migration-friendly strategy:

1. Define domain types and ID helpers.
2. Add workspace manifest creation and loading.
3. Add JSONL metadata stores for sources/evidence/chunks.
4. Backfill existing `raw/sources` into `Source` records without moving files.
5. Extract paragraph-level `Evidence` from readable Markdown/source text.
6. Link future chunks to `evidence_id`.
7. Update ingest to write Source/Evidence metadata before summaries or wiki pages.
8. Update Q&A to require citations from known evidence.
9. Add SQLite indexing after metadata shape stabilizes.

Why JSONL first:

- Easy to inspect and export.
- Good fit for append-only ingest logs.
- Low risk for existing workspaces.
- Does not add native dependency churn.

Why SQLite later:

- Needed for query performance, FTS, joins, migration status, and larger workspaces.
- Should be introduced when repository patterns and schema migrations are clear.

## 8. Integration Order

Recommended implementation order:

1. `src/domain`: shared types, IDs, statuses.
2. `src/workspace`: manifest loader/creator with compatibility for old workspaces.
3. `src/source-store`: Source metadata JSONL store and backfill.
4. `src/evidence-store`: paragraph/file-level evidence extraction and JSONL store.
5. `src/model-router`: wrapper around current model, embedding, and web-search transports.
6. `src/citations`: citation types and validation helpers.
7. Ingestion integration: ensure raw source and Source/Evidence records exist before generation.
8. Review integration: route generated summaries/entities/relations/chunks through review states.
9. Q&A integration: retrieve chunks through evidence-aware contract and require citations.
10. Research integration: persist `ResearchRun` plan/steps/results/citations before wiki write-back.

The highest-risk migrations, chat and ingest, should happen only after the new stores and router have tests.

## 9. Minimum Scope Per Module

| Module | Minimum implementation | Explicitly out of scope |
|---|---|---|
| Domain types | Interfaces, enums, ID helpers, exports | Business logic rewrite |
| Workspace manager | Manifest create/load/validate, old workspace compatibility | Full workspace migration UI |
| Source store | Append/read/list Source records, filename backfill | Rich web snapshots, dedup UI |
| Evidence store | Paragraph/file evidence from current source text | OCR, video timestamping, table extraction |
| Model Router | Wrap current transports, policy checks, redaction | New providers, agent framework |
| Citation helpers | Citation type and validation against metadata | Full UI citation browser |
| Review states | Status vocabulary and migration helpers | Complete review console redesign |
| ResearchRun | Trace type and simple persistence | Full research planner rewrite |

## 10. Expected Impacted Files

Likely new files:

- `src/domain/*`
- `src/workspace/*`
- `src/source-store/*`
- `src/evidence-store/*`
- `src/model-router/*`
- `src/citations/*`
- `src/migrations/*`
- `docs/TEST_STRATEGY.md` later

Likely modified TypeScript files:

- `src-tauri/src/commands/project.rs` or frontend project creation wrapper for manifest creation.
- `src/lib/project-store.ts` for workspace manifest/config loading boundaries.
- `src/lib/ingest.ts` after Source/Evidence stores land.
- `src/lib/ingest-queue.ts` after SourceDraft normalization lands.
- `src/lib/embedding.ts` after Model Router wrapping lands.
- `src/lib/web-search.ts` after Model Router wrapping lands.
- `src/lib/llm-client.ts` and `src/lib/llm-providers.ts` only as adapter internals.
- `src/components/chat/chat-panel.tsx` after citation-aware Q&A lands.
- `src/stores/review-store.ts` after review status migration lands.
- `src/stores/research-store.ts` after ResearchRun persistence lands.

Likely modified tests:

- Existing ingest, embedding, review, search, and provider tests.
- New tests for domain IDs, workspace manifest, source/evidence stores, router policy, and citation validation.

## 11. Validation Strategy

Use the current package scripts:

- `npm.cmd run typecheck` on Windows, `npm run typecheck` elsewhere.
- `npm.cmd run test:mocks` on Windows, `npm run test:mocks` elsewhere.
- `npm.cmd run build` on Windows, `npm run build` elsewhere.

Do not run `test:llm` as a default gate. It depends on real model endpoints and should stay explicitly configured.

Add focused tests as each module lands:

- Domain ID/status helpers.
- Workspace manifest create/load.
- Source backfill from existing `raw/sources`.
- Evidence extraction from sample Markdown and plain text.
- Router privacy denial paths.
- Secret redaction.
- Citation validation.
- Ingest failure leaves raw files and logs failure.

## 12. Rollback Strategy

The refactor should be reversible because it is additive.

For each task:

- Keep edits small and module-scoped.
- Do not rewrite existing raw source files.
- Do not move existing wiki pages.
- Keep old workspace open paths working.
- Add manifest/JSONL files only under `.llm-wiki/`.
- Gate new behavior behind compatibility checks until migrated.
- Commit each task independently.

If a task fails:

- Remove or ignore the new `.llm-wiki/*` metadata files.
- Fall back to current filename/path-based behavior.
- Keep current `streamChat`, embedding, web search, and LanceDB paths operational.

## 13. Major Risks And Mitigations

| Risk | Mitigation |
|---|---|
| Identity migration breaks existing workspaces | Add metadata beside existing files; backfill without moving raw/wiki files. |
| Source/evidence model becomes too complex too early | Start with file-level and paragraph-level evidence only. |
| Model Router refactor disrupts working providers | Wrap current functions first; migrate low-risk callers before chat/ingest. |
| Privacy policy blocks too much and hurts usability | Use explicit workspace privacy modes and actionable error messages. |
| API keys remain in ordinary app state too long | Introduce `SecretStore` before export/backup features. |
| JSONL metadata becomes slow | Move to SQLite after schema stabilizes and tests exist. |
| Citation IDs are fabricated by model output | Generate citation IDs in code and validate against Evidence records. |
| Deep research remains untraceable | Add `ResearchRun` persistence before changing UX. |

## 14. Phase 2 Task List

### P2-T001 Shared Domain Types

Create shared TypeScript domain types and ID helpers.

Status: implemented on 2026-04-27 as an additive `src/domain` module.

Implemented scope:

- Exported target concept types for Workspace, SourceDraft, Source, Evidence, Chunk, WikiPage, Entity, Relation, Project, SourcePack, ResearchRun, ReviewItem, Job, Citation, and ModelTask.
- Added stable domain ID prefixes and helper functions in `src/domain/ids.ts`.
- Added focused tests for ID creation, validation, parsing, and first-phase concept prefix coverage.
- No business behavior was wired through these types yet.

Acceptance:

- New `src/domain` module exports all target concepts.
- No business behavior changes.
- Typecheck passes.
- Focused tests pass if helpers are executable.

### P2-T002 Workspace Manifest

Add `.llm-wiki/workspace.json` create/load/validate behavior.

Acceptance:

- New workspaces receive a manifest.
- Existing workspaces open without data loss.
- Manifest creation is idempotent.
- Tests cover missing, valid, and invalid manifest cases.

### P2-T003 Source Metadata Store

Add Source metadata JSONL store and backfill from `raw/sources`.

Acceptance:

- Existing source files map to stable Source records.
- No raw files are moved or deleted.
- Failed backfill records errors.
- Tests cover Windows/macOS path normalization.

### P2-T004 Evidence Metadata Store

Add file/paragraph-level Evidence records.

Acceptance:

- Evidence records link to Source records.
- Evidence locations are deterministic enough for citations.
- Extraction failure logs an ingest error and preserves source files.
- Tests cover Markdown, plain text, and empty content.

### P2-T005 Model Router Shell

Add Model Router interfaces, adapters, privacy policy checks, and redaction helpers.

Acceptance:

- Existing providers still work through adapters.
- At least one low-risk caller uses the router.
- Local-only mode blocks cloud model, external embedding, and web-search calls.
- Tests cover policy and redaction behavior.

### P2-T006 Citation Contract

Add citation types and validation against Source/Evidence metadata.

Acceptance:

- Citation validation passes for known evidence IDs.
- Missing evidence returns an invalid/uncertain status.
- No model-generated citation is trusted without code validation.

### P2-T007 Ingestion Boundary Integration

Make current import/clip/manual source ingestion create Source/Evidence metadata before generation.

Acceptance:

- All ingestion inputs normalize through `SourceDraft`.
- Raw evidence is preserved before model calls.
- Pipeline failures record logs and do not delete raw files.
- Existing ingest tests pass with new metadata assertions.

## 15. Phase Gate

Do not begin user-facing feature expansion until:

- `docs/AUDIT_LLM_WIKI.md` exists.
- `docs/BUILD_AUDIT.md` exists.
- `docs/DATA_MODEL_AUDIT.md` exists.
- `docs/MODEL_CALL_AUDIT.md` exists.
- `docs/REFACTOR_PLAN.md` exists and is reviewed.
- The first Phase 2 implementation task has a narrow scope and validation command list.

This plan completes the Phase 1 architecture audit package. The next human decision should be whether to approve Phase 2 starting with `P2-T001 Shared Domain Types`.
