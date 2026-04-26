# Pull Request

## Summary

<!-- Briefly describe what this PR changes. -->



## Related Issue / Task

<!-- Example: Closes #123, Task ID: P4-T002 -->



## Phase

<!-- Example: Phase 4 - Evidence-first Ingestion -->



## Track

<!-- Choose one:
- Track A - Core Architecture
- Track B - User-facing Product
- Track C - Quality / Safety / Release
-->



## Type of Change

- [ ] Analysis / documentation only
- [ ] New feature
- [ ] Bug fix
- [ ] Refactor
- [ ] Test update
- [ ] Security / privacy
- [ ] Release / packaging
- [ ] Architecture change

## Scope Control

### Files / directories intentionally changed

```text

```

### Files / directories that should not have changed

```text

```

## Checklist: Project Principles

- [ ] This PR preserves local-first behavior.
- [ ] This PR preserves raw evidence and does not replace evidence with summaries only.
- [ ] This PR does not make cloud services mandatory.
- [ ] This PR does not introduce heavy default dependencies such as Docker, Postgres, Redis, Neo4j, Qdrant, Milvus, Elasticsearch, R2R, RAGFlow, or ArchiveBox.
- [ ] This PR does not bypass `ModelRouter` for model calls.
- [ ] This PR does not log API keys.
- [ ] This PR does not export API keys by default.
- [ ] This PR does not fabricate citations, evidence IDs, or source IDs.
- [ ] This PR does not make optional engines mandatory.
- [ ] This PR does not change frozen concepts without an approved architecture-change issue.

## Implementation Notes

<!-- Explain important implementation details. -->



## Data / Storage Impact

- [ ] No data model change
- [ ] SQLite schema change
- [ ] File layout change
- [ ] Export/import behavior change
- [ ] Migration required

If migration or data impact exists, describe it:



## Privacy / Security Impact

- [ ] No privacy/security impact
- [ ] Touches model calls
- [ ] Touches API key storage
- [ ] Touches logs
- [ ] Touches export/import
- [ ] Touches local-only/privacy mode

Describe impact and mitigation:



## Evidence / Citation Impact

- [ ] No evidence/citation impact
- [ ] Touches EvidenceStore
- [ ] Touches chunking
- [ ] Touches citations
- [ ] Touches QA pipeline
- [ ] Touches citation validation

Describe impact:



## Validation

Codex or contributor inspected package scripts and ran:

- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] Other:

Validation result:



## Screenshots / Demo

<!-- For UI changes, add screenshots or a short demo description. -->



## Documentation Updated

- [ ] Not needed
- [ ] `docs/PRD.md`
- [ ] `docs/TECH_ARCHITECTURE.md`
- [ ] `docs/CODEX_PLAN.md`
- [ ] `docs/ROADMAP.md`
- [ ] `docs/API_CONTRACTS.md`
- [ ] `docs/DATA_MODEL_SPEC.md`
- [ ] Other:

## Rollback Plan

<!-- Explain how to safely revert this PR. -->



## Human Review Focus

Please pay special attention to:

- [ ] Scope creep
- [ ] Data loss risk
- [ ] Raw evidence preservation
- [ ] Privacy / API key handling
- [ ] ModelRouter usage
- [ ] Citation correctness
- [ ] Optional engines staying optional
- [ ] Export/import compatibility
- [ ] UI/UX correctness
- [ ] Test coverage

Additional notes:


