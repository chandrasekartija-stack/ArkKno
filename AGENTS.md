# AGENTS.md

## Project Goal

This project is a local-first personal AI knowledge base built by deeply extending LLM Wiki.

The product collects webpages, videos, files, notes, and chat-shared links into a local evidence-first knowledge repository.

It must preserve raw sources, generate readable Markdown and summaries, support human review, source-grounded Q&A, research workflows, and export/migration.

The product direction is not an enterprise search platform, not a generic agent platform, and not a Notion clone. It is a personal knowledge base with strong evidence preservation, local-first storage, structured Wiki knowledge, and research workspace capabilities.

## Recommended Product Architecture

Primary base:
- LLM Wiki

Capabilities to absorb or reference:
- Karakeep: Inbox, browser extension, mobile sharing, RSS, link/video collection experience
- ArchiveBox: raw evidence preservation model
- R2R: optional advanced RAG / GraphRAG engine
- RAGFlow: optional complex document parsing and strong citation engine
- AFFiNE / AppFlowy: research workspace and document UI inspiration
- Onyx: connector and search architecture reference only

Do not turn the product into a heavy multi-service Docker stack by default.

## Core Principles

1. Local-first by default.
2. Evidence-first: never replace raw evidence with summaries only.
3. File-first: prefer Markdown, JSON, JSONL, SQLite, HTML, PNG, PDF, and other portable formats.
4. Human-in-the-loop: generated summaries, chunks, entities, relations, and research outputs must be reviewable.
5. Model-agnostic: all model calls must go through a Model Router.
6. Connector-based ingestion: all inputs must normalize to SourceDraft / Source.
7. Advanced engines such as R2R, RAGFlow, and ArchiveBox must be optional, not required for default usage.
8. Never log API keys or private user content unnecessarily.
9. Preserve export, backup, and migration capability in every architecture decision.
10. Do not make cloud services mandatory for core usage.

## Default Architecture Direction

The default product should be:

- One local desktop app
- One local knowledge base directory
- One unified data model
- Local files for raw evidence and Wiki content
- SQLite or lightweight local storage for metadata
- Optional local or cloud models
- Optional advanced engines as plugins or sidecars

Avoid default dependencies on:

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

These may be supported later as optional advanced engines.

## Core Data Concepts

Use these concepts consistently:

- Workspace: local knowledge base directory
- Source: original collected item, such as webpage, video, file, chat message, image, audio, note
- Evidence: citeable unit from a source, such as paragraph, image, table, video timestamp, or document section
- Chunk: retrieval unit derived from a source
- WikiPage: generated or user-edited knowledge page
- Entity: person, organization, product, concept, event, place, claim
- Relation: connection between entities or claims
- Project: user-defined knowledge workspace for a goal or topic
- SourcePack: selected group of sources for Q&A or research
- ResearchRun: traceable research workflow with plan, steps, outputs, and citations
- ReviewQueue: human review workflow before or after ingestion

## Development Rules

- Keep changes scoped to the requested task.
- Analyze before modifying when the task touches architecture.
- Add tests for new logic.
- Do not introduce heavy services as default dependencies.
- Do not bypass the local workspace data model.
- Do not remove or overwrite raw evidence files.
- Do not call model providers directly from business modules; use Model Router.
- Do not fabricate citations or evidence IDs.
- If no evidence is found, return uncertainty rather than inventing an answer.
- Update docs when adding architecture-level behavior.
- Prefer small, reviewable PRs.
- Preserve compatibility with Windows and macOS.

## Privacy and Security Rules

- Do not log API keys.
- Do not expose user private content in logs unless explicitly needed for local debugging.
- Do not send local user data to cloud models unless the configured privacy mode allows it.
- API keys should be stored through a secure storage abstraction.
- Exported knowledge bases must not include API keys by default.
- Sensitive projects should be able to run in local-only mode.

## Ingestion Rules

All ingestion inputs must normalize to SourceDraft and then Source.

Every imported source should preserve raw evidence before generation.

For webpages, prefer preserving:

- original URL
- captured timestamp
- original HTML
- readable Markdown
- screenshot when available
- PDF snapshot when available
- extracted images when available
- metadata
- ingest log

For videos, prefer preserving:

- original URL
- title
- platform metadata
- cover image
- subtitles if available
- transcript if generated
- timestamps
- summary
- ingest log

Pipeline failures should not delete raw files. Failures must be recorded in ingest logs.

## Review Rules

Generated summaries, labels, entities, relations, chunks, and research outputs should be reviewable.

The default workflow should support:

- pending review
- approved
- rejected
- needs regeneration

Manual edits should be recorded where practical.

## Retrieval and Q&A Rules

Q&A must be source-grounded.

Answers should return citations whenever possible.

Citations should trace back to:

- source_id
- evidence_id
- chunk_id when applicable
- original source path or URL
- paragraph/page/timestamp when available

If no reliable evidence is found, the answer should say so.

## Research Workflow Rules

Deep research is not a single chat message. It should be implemented as a traceable workflow:

1. User goal
2. Research plan
3. Source scope or SourcePack
4. Sub-questions
5. Evidence retrieval
6. Intermediate notes
7. Gap detection
8. Synthesis
9. Report generation
10. Citation validation
11. User review
12. Wiki write-back

## Validation

Before finishing a coding task, inspect the package scripts and run the available validation commands, such as:

- typecheck
- test
- lint
- build

If commands differ, report the actual available commands.

## Documentation

Important docs should live under:

- docs/PRD.md
- docs/TECH_ARCHITECTURE.md
- docs/CODEX_PLAN.md
- docs/AUDIT_LLM_WIKI.md
- docs/REFACTOR_PLAN.md

When architecture changes, update the relevant docs.

## First Development Phase

The first phase is not feature development. The first phase is repository audit.

The first Codex task should only analyze the LLM Wiki codebase and produce:

- docs/AUDIT_LLM_WIKI.md

Do not implement product features until the audit and refactor plan are complete.