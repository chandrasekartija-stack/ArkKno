# Gitignore Docs Tracking Report

**Task ID:** P1-FIX001
**Phase:** Phase 1 - Base Code Audit
**Track:** Track C - Quality / Safety / Release
**Title:** Make project docs trackable in Git

## 1. Rule That Ignored Docs

The current `.gitignore` contained this rule:

```gitignore
# Internal docs (not shipped)
docs/
```

That rule ignored the entire `docs/` directory. As a result, new audit and governance files such as `docs/AUDIT_LLM_WIKI.md` were present on disk but not visible to normal `git status --short` output and could not be added with a normal `git add`.

## 2. Minimal Modification Made

Removed only the `docs/` ignore block from `.gitignore`.

No other ignore rules were changed. Existing ignores for dependencies, build outputs, Rust build artifacts, generated Tauri files, environment files, test data, editor files, logs, and local brainstorming assets were preserved.

## 3. Docs Files That Should Be Trackable

After the change, these existing Markdown governance files should be trackable by normal Git commands:

- `docs/PRD.md`
- `docs/TECH_ARCHITECTURE.md`
- `docs/CODEX_PLAN.md`
- `docs/ROADMAP.md`
- `docs/PROJECT_STATE_REPORT.md`
- `docs/ARKKNO_IMPORT_REPORT.md`
- `docs/AUDIT_LLM_WIKI.md`
- `docs/GITIGNORE_DOCS_TRACKING_REPORT.md`

Future Markdown files under `docs/*.md` and `docs/**/*.md` should also be trackable.

## 4. Build and Dependency Ignores

The following rules remain in place:

```gitignore
node_modules/
dist/
dist-ssr/
*.tsbuildinfo
src-tauri/target/
src-tauri/gen/
```

Therefore `node_modules/`, `dist/`, Rust `target/`, and related generated outputs remain ignored.

## 5. Business Code Changes

No business code was modified.

This task changed only:

- `.gitignore`
- `docs/GITIGNORE_DOCS_TRACKING_REPORT.md`

It also stages the already-created audit artifact:

- `docs/AUDIT_LLM_WIKI.md`

## 6. Future Docs Behavior

Future Markdown documents added under `docs/` should be visible to `git status --short` and addable with normal `git add` commands, without needing `git add -f`.

