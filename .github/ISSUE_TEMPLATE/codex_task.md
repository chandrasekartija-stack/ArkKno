---
name: Codex Task
about: Create a scoped task for Codex to implement, analyze, test, or refactor
title: "[Codex][P?-T???] "
labels: ["codex", "needs-triage"]
assignees: ""
---

# Codex Task

## Task ID

<!-- Example: P4-T002 -->



## Phase

<!-- Example: Phase 4 - Evidence-first Ingestion -->



## Track

<!-- Choose one:
- Track A - Core Architecture
- Track B - User-facing Product
- Track C - Quality / Safety / Release
-->



## Title



## Goal

<!-- Describe the exact goal of this task in one or two paragraphs. -->



## Context Docs

Codex must read these before starting:

- [ ] `AGENTS.md`
- [ ] `docs/PRD.md`
- [ ] `docs/TECH_ARCHITECTURE.md`
- [ ] `docs/CODEX_PLAN.md`
- [ ] `docs/ROADMAP.md`

Additional task-specific docs:

- [ ] `docs/AUDIT_LLM_WIKI.md`
- [ ] `docs/REFACTOR_PLAN.md`
- [ ] `docs/MODULE_BOUNDARIES.md`
- [ ] `docs/DATA_MODEL_SPEC.md`
- [ ] `docs/API_CONTRACTS.md`
- [ ] `docs/TEST_STRATEGY.md`

Other:



## Task Type

<!-- Choose one or more:
- Analysis only
- Implementation
- Refactor
- Test
- Documentation
- Bug fix
- Security / privacy
- Release / packaging
-->



## Allowed Files / Directories

Codex may modify only these files or directories unless explicitly approved:

```text
# Example:
core/evidence/**
tests/evidence/**
docs/*
```



## Forbidden Files / Directories

Codex must not modify these files or directories:

```text
# Example:
apps/desktop/**
core/retrieval/**
core/research/**
package.json unless explicitly approved
lock files unless dependency changes are explicitly approved
```



## Implementation Requirements

<!-- List exact requirements. Be specific. -->

1. 
2. 
3. 



## Non-negotiable Rules

Codex must follow these project rules:

- [ ] Preserve local-first behavior.
- [ ] Preserve raw evidence; never replace raw evidence with summaries only.
- [ ] Do not introduce heavy default dependencies such as Docker, Postgres, Redis, Neo4j, Qdrant, Milvus, Elasticsearch, R2R, RAGFlow, or ArchiveBox.
- [ ] Do not bypass `ModelRouter` for model calls.
- [ ] Do not log API keys.
- [ ] Do not fabricate citations, evidence IDs, or source IDs.
- [ ] Do not make optional engines mandatory.
- [ ] Do not change frozen concepts without an architecture-change issue.
- [ ] Keep the PR small and reviewable.



## Validation Commands

Codex should inspect package scripts and run available commands.

Suggested commands:

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

If commands differ, Codex must report the actual available commands.



## Expected Artifacts

<!-- Examples: implementation files, tests, docs, audit report. -->

- [ ] 
- [ ] 
- [ ] 



## Definition of Done

This task is complete when:

- [ ] Implementation or document exists.
- [ ] Tests are added or updated where applicable.
- [ ] Validation commands pass, or failures are documented with reason.
- [ ] No out-of-scope files are changed.
- [ ] No raw evidence or user data safety rule is violated.
- [ ] Documentation is updated if architecture or behavior changed.



## Rollback Plan

<!-- Explain how to safely revert this task. -->



## Human Review Required?

- [ ] Yes
- [ ] No

If yes, review focus:



## Additional Notes


