# Data Model Audit

**Task ID:** P1-T003
**Phase:** Phase 1 - Base Code Audit
**Track:** Track A - Core Architecture
**Title:** Audit existing data models
**Audit date:** 2026-04-27
**Branch:** `codex/import-arkkno-source`

## 1. Audit Summary

The imported LLM Wiki / ArkKno codebase already has a useful local-first file model, but it is not yet the target evidence-first product data model.

Current data is centered on:

- A local project directory.
- Raw collected files under `raw/sources`.
- Generated Markdown wiki pages under `wiki/*`.
- Frontmatter fields such as `type`, `title`, `tags`, `related`, and `sources`.
- In-memory or JSON-backed queues for ingest, review, research, and cache state.
- Optional LanceDB chunk vectors keyed by wiki page id.

The strongest reusable pieces are the workspace folder layout, file-first wiki pages, Markdown frontmatter conventions, ingest queue, review item UI/store, Markdown chunker, chunk-level vector store, and graph/link extraction.

The largest gap is identity. Raw sources, evidence units, generated pages, chunks, citations, review items, and research runs do not share durable IDs. Most joins happen through filenames, page slugs, relative paths, or loose frontmatter `sources` arrays. This is workable for a personal wiki prototype, but it is not enough for source-grounded Q&A, citation validation, migration, or human review of generated knowledge.

Migration is feasible. The existing file structure can be wrapped by a new metadata layer without deleting or rewriting raw evidence. The recommended path is to introduce additive IDs and manifests first, then backfill current `raw/sources`, `wiki/*`, review queue, and LanceDB chunk rows into the target `Workspace`, `Source`, `Evidence`, `Chunk`, `WikiPage`, `ReviewQueue`, `SourcePack`, and `ResearchRun` concepts.

## 2. Scope And Method

Read-only audit areas:

- Type definitions: `src/types/wiki.ts`, `src-tauri/src/types/wiki.rs`.
- Workspace creation/opening: `src-tauri/src/commands/project.rs`.
- Ingestion and generated wiki writes: `src/lib/ingest.ts`, `src/lib/ingest-queue.ts`, `src/lib/ingest-cache.ts`, `src-tauri/src/clip_server.rs`.
- Review state and sweep helpers: `src/stores/review-store.ts`, `src/lib/review-utils.ts`, `src/lib/sweep-reviews.ts`.
- Research state and workflow: `src/stores/research-store.ts`, `src/lib/deep-research.ts`.
- Search, graph, and retrieval: `src/lib/search.ts`, `src/lib/wiki-graph.ts`, `src/lib/graph-relevance.ts`, `src/lib/embedding.ts`, `src/lib/text-chunker.ts`, `src-tauri/src/commands/vectorstore.rs`.
- Source deletion and cascade cleanup: `src/lib/source-delete-decision.ts`, `src/lib/wiki-page-delete.ts`, `src/components/sources/sources-view.tsx`.
- Supporting tests and fixtures under `src/lib/*.test.ts`, `src/stores/*.test.ts`, and `tests/fixtures`.

No business code, migrations, or storage files were modified.

## 3. Existing Workspace Model

### Current Structures

TypeScript defines:

```ts
interface WikiProject {
  id: string
  name: string
  path: string
}

interface FileNode {
  name: string
  path: string
  is_dir: boolean
  children?: FileNode[]
}
```

Rust defines a narrower protocol type:

```rust
pub struct WikiProject {
    pub name: String,
    pub path: String,
}
```

There is already a project identity registry in `src/lib/project-identity.ts`, and ingest queue tasks prefer `projectId` over `projectPath`. That is a good starting point for the target `Workspace` concept.

### Current Directory Layout

New projects create:

```text
raw/sources/
raw/assets/
wiki/entities/
wiki/concepts/
wiki/sources/
wiki/queries/
wiki/comparisons/
wiki/synthesis/
schema.md
purpose.md
wiki/index.md
wiki/log.md
wiki/overview.md
.obsidian/
```

This layout is simple, local-first, portable, and mostly aligned with the desired product direction. It does not yet include a canonical metadata database or manifest for Sources, Evidence, Chunks, ResearchRuns, or ReviewQueue.

### Gaps

- TypeScript expects `WikiProject.id`, but Rust create/open project responses only return `name` and `path`.
- Project validity is checked by `schema.md` and `wiki/`, not by a versioned workspace manifest.
- No explicit workspace schema version or migration record exists.
- Recent projects and app settings live in Tauri plugin-store `app-state.json`, outside the knowledge base directory.

### Reuse

Keep:

- Local project directory as the `Workspace`.
- Existing `raw/` and `wiki/` folder split.
- Project UUID registry concept.
- Obsidian-compatible Markdown and wikilinks.

Add:

- `.llm-wiki/workspace.json` or equivalent manifest.
- Metadata schema version.
- Stable `workspace_id`.
- Migration log and backup/version metadata.

## 4. Existing Source Model

### Current Structures

There is no explicit `Source` or `SourceDraft` type. Sources are represented as files, usually under `raw/sources`, plus filename references in generated wiki frontmatter.

Observed source paths:

- Manual/file import: source files copied into `raw/sources`.
- Browser clipper: `src-tauri/src/clip_server.rs` writes Markdown files into `raw/sources`.
- Deep research: web synthesis pages are saved into `wiki/queries`, then auto-ingested like source material.

The browser clipper stores raw-ish Markdown:

```yaml
---
type: clip
title: "..."
url: "..."
clipped: YYYY-MM-DD
origin: web-clip
sources: []
tags: [web-clip]
---

# Title

Source: URL

content...
```

Generated source summary pages live under `wiki/sources/*.md` and use a frontmatter `sources` array to point back to the source filename.

### Gaps

- No `SourceDraft` normalization boundary exists. Browser clips, files, deep research outputs, and web search results enter different paths.
- No durable `source_id` exists.
- Source identity is usually filename or path based.
- Source metadata is split across raw file frontmatter, wiki source summary frontmatter, ingest cache, and queue state.
- Raw webpage preservation is incomplete: URL and readable Markdown can exist, but original HTML, screenshots, PDF snapshots, extracted images, and ingest logs are not guaranteed.
- A source can be deleted or renamed without a central metadata row recording lifecycle state.
- There is no first-class source status such as `draft`, `imported`, `parsed`, `review_pending`, `approved`, or `failed`.

### Reuse

Keep:

- `raw/sources` as the raw Source storage area.
- Browser clip Markdown capture as a lightweight SourceDraft input.
- `wiki/sources` source summary pages as human-readable Source views.
- Existing source deletion cascade tests and source frontmatter merge logic.

Add:

- `SourceDraft` type for connector output.
- `Source` type with stable `source_id`, original locator, media type, capture time, raw file paths, metadata path, state, and privacy mode.
- Per-source directory option for richer preservation, for example `sources/source_xxx/raw.html`, `readable.md`, `metadata.json`, `ingest.log`.
- Backfill mapping from existing filenames to generated `source_id`s.

## 5. Existing Evidence Model

### Current Structures

There is no explicit `Evidence` model. The closest existing structures are:

- Raw source files in `raw/sources`.
- Markdown source summary pages in `wiki/sources`.
- Page frontmatter `sources`.
- Chunk rows in LanceDB v2.
- Search snippets produced dynamically from file content.
- Web-search synthesis references saved as numbered Markdown links in research pages.

### Gaps

- No durable `evidence_id`.
- No paragraph/page/timestamp/table/image-level evidence units.
- No citation table or JSONL map from claims to evidence.
- No way to validate that a model answer's citation refers to an existing evidence unit.
- No human verification field for individual evidence.
- Existing wiki pages can mention evidence in prose, but citations are not machine-verifiable.

### Reuse

Keep:

- Raw files as immutable evidence sources.
- Markdown-readable source pages.
- `text-chunker.ts` offsets as a starting point for evidence span location.

Add:

- `Evidence` records with `source_id`, `evidence_id`, `type`, `text`, `location`, `raw_path`, `human_verified`, and `created_at`.
- A citation map from generated claims to evidence IDs.
- Evidence extraction step before summary/wiki generation.
- Failure-safe ingest logs that survive partial pipeline failure.

## 6. Existing Chunk And Vector Model

### Current Structures

The Markdown chunker defines:

```ts
interface Chunk {
  index: number
  text: string
  headingPath: string
  charStart: number
  charEnd: number
  oversized: boolean
}
```

The current LanceDB v2 table stores one row per wiki page chunk:

```text
chunk_id      "${page_id}#${chunk_index}"
page_id
chunk_index
chunk_text
heading_path
vector
```

Search returns chunk metadata, then TypeScript groups results by page:

```ts
interface PageSearchResult {
  id: string
  score: number
  matchedChunks?: Array<{ text: string; headingPath: string; score: number }>
}
```

### Strengths

- Chunking is deterministic and Markdown-aware.
- Chunks carry heading context and character offsets.
- Vector rows have chunk text, heading path, page id, and stable per-page replacement semantics.
- Empty chunk upsert does not delete existing vectors, which avoids data loss on transient embedding failure.
- Page deletion cascades to vector chunk deletion.

### Gaps

- `chunk_id` is scoped to a wiki page, not a Source/Evidence object.
- Chunks are derived from generated wiki pages, not raw source evidence.
- No `source_id`, `evidence_id`, content hash, model id, embedding model version, or parser version is stored in the LanceDB rows.
- Chunk offsets refer to Markdown content input, but there is no persistent record tying them to source raw file offsets.
- The vector store is optional and separate from a canonical metadata layer.

### Reuse

Keep:

- `text-chunker.ts`.
- LanceDB v2 chunk schema as an optional retrieval index.
- Chunk search grouping and page score blending.

Adapt:

- Extend chunk identity from `page_id#chunk_index` toward durable `chunk_id`.
- Add `source_id` and `evidence_id` to the canonical metadata layer first; then optionally mirror into LanceDB metadata.
- Track embedding model and chunker configuration for reindexing.

## 7. Existing WikiPage Model

### Current Structures

TypeScript defines:

```ts
interface WikiPage {
  path: string
  content: string
  frontmatter: Record<string, unknown>
}
```

Generated pages are Markdown files under:

```text
wiki/entities/
wiki/concepts/
wiki/sources/
wiki/queries/
wiki/comparisons/
wiki/synthesis/
wiki/index.md
wiki/log.md
wiki/overview.md
```

The ingest prompt requires frontmatter:

```yaml
type: source | entity | concept | comparison | query | synthesis
title: Human-readable title
created: YYYY-MM-DD
updated: YYYY-MM-DD
tags: []
related: []
sources: ["original-file"]
```

### Strengths

- File-first Markdown pages are portable and human-editable.
- Wiki pages use Obsidian-compatible wikilinks.
- Source frontmatter merge logic prevents single-source clobbering when pages are updated from multiple sources.
- Page deletion has an embedding cleanup helper.

### Gaps

- No stable `wiki_page_id` independent of path/slug.
- Frontmatter parsing is mostly regex-based and partial.
- `sources` stores filenames, not `source_id`s.
- No page revision/version model.
- Manual edits are not recorded as patches.
- Page provenance is page-level only; claims inside a page do not carry evidence IDs.
- Structural pages and content pages share the same Markdown storage without a manifest.

### Reuse

Keep:

- Markdown file as the primary human-editable WikiPage body.
- Frontmatter for portable metadata.
- Wikilinks and graph extraction.

Add:

- Stable `wiki_page_id`.
- Frontmatter `source_ids` and `evidence_ids` fields, or a sidecar metadata file.
- Page revision metadata.
- Claim/citation map for generated sections.

## 8. Existing Review Model

### Current Structures

Review state is:

```ts
interface ReviewItem {
  id: string
  type: "contradiction" | "duplicate" | "missing-page" | "confirm" | "suggestion"
  title: string
  description: string
  sourcePath?: string
  affectedPages?: string[]
  searchQueries?: string[]
  options: ReviewOption[]
  resolved: boolean
  resolvedAction?: string
  createdAt: number
}
```

Ingest parses optional `---REVIEW: ...---` blocks from model output, then adds review items to Zustand state.

### Strengths

- Human review already exists as a product surface.
- Review items cover contradictions, duplicates, missing pages, confirmations, and suggestions.
- Review items can link to affected pages and search queries.
- Tests cover normalization, dedupe, and sweep behavior.

### Gaps

- Review item IDs are in-memory counters (`review-1`, etc.), not durable.
- Review state is not clearly part of the workspace metadata model.
- Status is boolean `resolved`, not the target lifecycle `pending`, `approved`, `rejected`, `needs_regeneration`.
- Review items point to `sourcePath` and `affectedPages`, not stable `source_id`, `evidence_id`, `chunk_id`, `wiki_page_id`, or `research_run_id`.
- No review patch/audit log is persisted for manual edits.
- Generated chunks, entities, relations, citations, and evidence units are not individually reviewable.

### Reuse

Keep:

- Review UI/store as the initial Review Console surface.
- Review block parser as a compatibility bridge.
- Deduping and sweep tests.

Add:

- `ReviewQueue` repository persisted per workspace.
- Stable `review_id`.
- Target references by stable IDs.
- Status enum, reviewer action, timestamp, and patch trail.

## 9. Existing Graph Model

### Current Structures

Graph nodes and edges are derived from Markdown files and wikilinks:

```ts
interface GraphNode {
  id: string
  label: string
  type: string
  path: string
  linkCount: number
  community: number
}

interface GraphEdge {
  source: string
  target: string
  weight: number
}
```

Retrieval graph nodes add:

```ts
interface RetrievalNode {
  id: string
  title: string
  type: string
  path: string
  sources: readonly string[]
  outLinks: ReadonlySet<string>
  inLinks: ReadonlySet<string>
}
```

Weights combine direct links, source overlap, common neighbors, and type affinity.

### Strengths

- Graph construction is file-first and deterministic.
- Wikilinks already provide a natural user-editable graph.
- Community detection and knowledge gap detection are useful product surfaces.
- Source overlap weighting is a good bridge toward provenance-aware graph relevance.

### Gaps

- Graph nodes are page slugs, not `Entity` or `Claim` IDs.
- Graph edges are page links, not typed `Relation` records.
- No relation predicates such as `supports`, `opposes`, `part_of`, `causes`, or `compares_with`.
- Edges do not store evidence IDs.
- Generated entity/relation extraction is not modeled separately from wiki page generation.
- Renaming a page changes the graph identity.

### Reuse

Keep:

- Wikilink graph as a user-facing graph.
- Relevance scoring and community detection.

Add:

- `Entity` and `Relation` stores.
- Evidence-backed relations.
- Separate page graph, entity graph, and claim/evidence graph.

## 10. Existing Search And Q&A Data Model

### Current Structures

Search works over:

- Markdown wiki files under `wiki`.
- Raw source files under `raw/sources`.
- Optional LanceDB chunk vectors derived from wiki pages.

Search results are:

```ts
interface SearchResult {
  path: string
  title: string
  snippet: string
  titleMatch: boolean
  score: number
}
```

Hybrid search uses token scoring plus reciprocal-rank fusion with vector search.

### Strengths

- Search includes both generated wiki and raw sources.
- Vector search is optional.
- Result snippets are simple and local.
- RRF avoids mixing incompatible score scales.

### Gaps

- Search results return paths, not stable source/evidence/chunk IDs.
- Snippets are not durable evidence records.
- Q&A citations cannot reliably map to `source_id`, `evidence_id`, `chunk_id`, or exact source location.
- Vector rows are wiki-page derived, so source-grounded Q&A could cite generated summaries rather than raw evidence.

### Reuse

Keep:

- Token search over local files.
- Optional vector index.
- RRF fusion strategy.

Add:

- Retrieval results shaped around `Evidence` and `Chunk`.
- Citation validation before answer display.
- Clear uncertainty path when no evidence is found.

## 11. Existing Research Model

### Current Structures

Research tasks are in-memory Zustand state:

```ts
interface ResearchTask {
  id: string
  topic: string
  searchQueries?: string[]
  status: "queued" | "searching" | "synthesizing" | "saving" | "done" | "error"
  webResults: WebSearchResult[]
  synthesis: string
  savedPath: string | null
  error: string | null
  createdAt: number
}
```

Deep research flow:

1. Queue topic.
2. Run web search.
3. Synthesize web results with the LLM.
4. Save a Markdown page under `wiki/queries/research-...md`.
5. Auto-ingest that research page to generate wiki entities/concepts.

### Strengths

- Research is already modeled as a multi-step task with status.
- Web results are retained in task state during the run.
- Saved research pages include references.
- Research output is fed back into the wiki pipeline.

### Gaps

- No durable `ResearchRun`.
- Research state is not persisted as a traceable workflow artifact.
- No explicit plan, sub-questions, evidence retrieval steps, gap detection, citation validation, or user review state.
- Web results and references are saved as Markdown text, not Sources/Evidence.
- Research result auto-ingest can turn web synthesis into wiki knowledge without first preserving each web result as raw evidence.

### Reuse

Keep:

- Task status machine and panel.
- Saved research pages under `wiki/queries`.
- Web search query support in review suggestions.

Add:

- `ResearchRun` metadata JSON/SQLite row.
- `ResearchStep` records with inputs, outputs, model, evidence IDs, and status.
- SourcePack scope.
- Citation validation and review before wiki write-back.

## 12. Existing Entity And Relation Model

### Current Structures

There are no explicit `Entity` or `Relation` records. Entities and concepts are represented as Markdown pages under `wiki/entities` and `wiki/concepts`, and links between them are wikilinks in page bodies.

### Gaps

- Entity identity is a page slug.
- No aliases, canonical names, extraction provenance, confidence, or human verification.
- Relations are untyped page links.
- No relation evidence IDs.

### Reuse

Keep:

- Entity/concept Markdown pages as human-editable knowledge views.
- Wikilinks as user-friendly relationship notation.

Add:

- `Entity` table/file with stable IDs, aliases, type, source/evidence provenance, and review status.
- `Relation` table/file with subject, predicate, object, evidence IDs, confidence, and human verification.

## 13. Existing Persistence Map

| Concept | Current storage | Current identity | Target fit |
|---|---|---|---|
| Workspace | Project folder plus plugin-store recent project entry | Path plus partial UUID registry | Good base, needs manifest/version |
| Source | File under `raw/sources`; sometimes frontmatter | Filename/path | Needs `SourceDraft` and `source_id` |
| Evidence | Raw file text or search snippet | None | Missing |
| Chunk | LanceDB row from wiki page chunk | `page_id#chunk_index` | Useful but not source-grounded enough |
| WikiPage | Markdown under `wiki/*` | Path/slug | Good base, needs `wiki_page_id` and provenance |
| ReviewItem | Zustand state and test fixtures | In-memory counter | Needs durable repository |
| Entity | Markdown page under `wiki/entities` | Slug | Needs canonical entity store |
| Relation | Wikilink edge | Source/target page slug | Needs typed relation store |
| Project/SourcePack | Folder and search scope only | Path/view state | SourcePack missing |
| ResearchRun | ResearchTask state plus saved query page | In-memory task id / saved path | Needs durable run/step records |
| Citation | Markdown references / frontmatter `sources` | Filename or numbered web result | Needs evidence-backed citation IDs |

## 14. Target Model Gap Analysis

### Workspace

Partially present. The project folder is right, but workspace identity/versioning needs to move into a durable workspace manifest.

### SourceDraft

Missing. Connector outputs are not normalized before persistence.

### Source

Partially present as raw files and source summary pages. Needs durable IDs, metadata, lifecycle, and raw-evidence file manifest.

### Evidence

Missing. This is the most important gap for the target product.

### Chunk

Partially present. Current chunks are strong technically, but they are derived from wiki pages and do not have source/evidence provenance.

### WikiPage

Partially present. Markdown pages are strong, but page IDs, revisions, and claim-level provenance are missing.

### Entity

Partially present as entity pages. Missing structured entity metadata.

### Relation

Partially present as wikilinks. Missing typed evidence-backed relations.

### SourcePack

Missing. Search scope and selected pages exist only implicitly in UI/task flow.

### ResearchRun

Partially present as `ResearchTask`. Needs durable trace, plan, steps, evidence, and citation validation.

### ReviewQueue

Partially present as `ReviewItem`. Needs persistence, target references, status enum, and audit trail.

## 15. Reuse Candidates

High-confidence reuse:

- Project folder layout and `raw` / `wiki` separation.
- Markdown WikiPage files and frontmatter.
- `raw/sources` as the default raw Source store.
- `wiki/sources` as the human-readable Source summary area.
- Ingest queue status/retry model.
- Review item UI and review block compatibility.
- Markdown chunker.
- LanceDB v2 chunk store as optional vector index.
- Wikilink graph builder.
- Search RRF fusion.
- Page deletion and embedding cascade cleanup.

Reuse with adaptation:

- `WikiProject.id` registry should become workspace manifest identity.
- Frontmatter `sources` should become `source_ids` or be backed by a sidecar map.
- `ReviewItem` should become persisted `ReviewRecord`.
- `ResearchTask` should become persisted `ResearchRun`.
- `page_id#chunk_index` should be a legacy/derived index id, not the canonical `chunk_id`.

Replace or avoid:

- Regex-only frontmatter parsing for architecture-critical metadata.
- Filename/path identity as the primary join key.
- Research references saved only as numbered Markdown links.
- LLM-generated citations not validated against a local evidence store.

## 16. Migration Risks

### Risk: Filename Identity Drift

Existing source linkage depends heavily on filenames and paths. Renaming, moving, or deduping files can break provenance.

Mitigation:

- Introduce source manifest first.
- Backfill IDs without moving files.
- Preserve old filename fields as aliases.

### Risk: Existing Wiki Pages Lack Machine Citations

Current pages may have `sources` frontmatter but no paragraph-level evidence links.

Mitigation:

- Treat existing pages as legacy pages.
- Add page-level provenance first.
- Generate evidence maps incrementally during reingest or review.

### Risk: Vector Chunks Are Page-Derived

Current vector retrieval can surface generated wiki text without raw evidence mapping.

Mitigation:

- Keep current index for wiki search.
- Add a source/evidence chunk index separately.
- Make Q&A cite evidence chunks by default.

### Risk: Review State Durability

Review items generated in memory can be lost unless persisted by surrounding app state.

Mitigation:

- Persist ReviewQueue per workspace before expanding review workflows.
- Backfill existing fixture shape into new records.

### Risk: Research Web Sources Are Not Preserved

Deep research currently synthesizes web search results and saves references, but does not necessarily preserve each result as a Source.

Mitigation:

- Convert web results into SourceDrafts before synthesis.
- Store source metadata, snippets, fetched content where possible, and citation mapping.

### Risk: Frontend/Rust Type Drift

TypeScript `WikiProject` includes `id`; Rust `WikiProject` does not.

Mitigation:

- Define shared protocol contracts.
- Add tests for project create/open hydration and registry backfill.

## 17. Recommended Refactor Path

1. Add workspace manifest and schema version without moving existing files.
2. Define shared target types for `Workspace`, `SourceDraft`, `Source`, `Evidence`, `Chunk`, `WikiPage`, `Entity`, `Relation`, `ReviewRecord`, `SourcePack`, and `ResearchRun`.
3. Add a lightweight metadata store, preferably SQLite plus JSON/JSONL export files as planned in `docs/TECH_ARCHITECTURE.md`.
4. Backfill existing `raw/sources` files into `Source` records.
5. Backfill existing `wiki/*` Markdown pages into `WikiPage` records and preserve existing frontmatter.
6. Add evidence extraction for raw/source Markdown before summary/wiki generation.
7. Split retrieval indexes into source/evidence chunks and wiki-page chunks.
8. Persist ReviewQueue and ResearchRun records.
9. Add citation validation before Q&A and research write-back.

## 18. Definition Of Done Check

- Existing data structures documented: yes.
- Gaps from target model identified: yes.
- Reuse and replacement candidates identified: yes.
- Migration risks documented: yes.
- Business code changed: no.
- Migrations changed: no.
- Storage files changed: no.

## 19. Validation

This task is documentation-only. No build, typecheck, lint, or test command was required to validate runtime behavior. The relevant previous validation is captured in `docs/BUILD_AUDIT.md`, where `typecheck`, `test:mocks`, and `build` passed for the imported project.
