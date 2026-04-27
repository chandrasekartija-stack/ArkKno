# Build Audit

**Task ID:** P1-T002
**Phase:** Phase 1 - Base Code Audit
**Track:** Track C - Quality / Safety / Release
**Title:** Build Audit
**Audit date:** 2026-04-27
**Branch:** `codex/import-arkkno-source`

## 1. Audit Summary

The imported ArkKno / LLM Wiki project can currently typecheck, run the non-real-LLM test suite, and build the frontend production bundle in this Windows PowerShell environment.

Current status:

- Install path: npm-based. `package-lock.json` exists, so `npm ci` is the recommended deterministic local install command. This audit did not rerun dependency installation because dependencies were already present and the task forbids dependency changes unless needed for audit.
- Typecheck: passes in this run.
- Mock tests: pass in this run, 45 test files and 705 tests.
- Build: passes in this run.
- Lint: no lint script or ESLint config was found.
- Dev server: `npm run dev` exists but was not executed because it starts a long-running service.
- Release/package: no package/release/publish npm scripts exist; release packaging is handled by GitHub Actions and Tauri config.

The project has enough build/test signal to continue with later Phase 1 audit tasks, including P1-T003 Data Model Audit. No build repair task is blocking Phase 1. Separate follow-up tasks are still recommended for lint coverage, CI determinism, and package-lock version hygiene.

## 2. Environment Information

| Item | Value | Notes |
|---|---|---|
| Shell | Windows PowerShell | Current Codex shell is `powershell`. |
| PowerShell version | 5.1.26100.8115 | Reported by `$PSVersionTable.PSVersion`. |
| OS version | Microsoft Windows NT 10.0.26200.0 | Reported by `[System.Environment]::OSVersion.VersionString`. |
| Node version | v24.11.1 | `node -v` passed. |
| npm version | 11.6.2 | `npm -v` failed due PowerShell script policy; `npm.cmd -v` passed. |
| Package manager | npm | `package-lock.json` exists; no pnpm/yarn lockfiles found. |
| Mixed package manager risk | Low | No `pnpm-lock.yaml`, `yarn.lock`, or `npm-shrinkwrap.json` found. |

PowerShell note: plain `npm` resolves to `C:\Program Files\nodejs\npm.ps1` and is blocked by the system execution policy. Use `npm.cmd` in this environment.

## 3. Key Build File Inventory

| File path | Purpose | Exists | Notes |
|---|---:|---:|---|
| `package.json` | npm package metadata, scripts, JS dependencies | Yes | Version is `0.3.13`; package is private. |
| `package-lock.json` | npm lockfile | Yes | Lockfile version is 3. Root lock metadata shows version `0.3.10`, while `package.json` is `0.3.13`; follow-up hygiene task recommended. |
| `npm-shrinkwrap.json` | npm shrinkwrap lock | No | Not used. |
| `pnpm-lock.yaml` | pnpm lockfile | No | No pnpm usage detected. |
| `yarn.lock` | Yarn lockfile | No | No Yarn usage detected. |
| `vite.config.ts` | Vite, React, Tailwind, path alias, Vitest config | Yes | Contains `test` config; no separate `vitest.config.*`. |
| `vitest.config.ts` | Vitest standalone config | No | Vitest config lives in `vite.config.ts`. |
| `vitest.config.js` | Vitest standalone config | No | Not used. |
| `tsconfig.json` | TypeScript solution config | Yes | References app and node configs. |
| `tsconfig.app.json` | App TypeScript config | Yes | Strict mode enabled; includes `src`. |
| `tsconfig.node.json` | Vite config TypeScript config | Yes | Strict mode enabled; includes `vite.config.ts`. |
| `eslint.config.js` / `eslint.config.mjs` / `eslint.config.ts` | ESLint flat config | No | No lint config found. |
| `.eslintrc*` | Legacy ESLint config | No | No lint config found. |
| `src-tauri/Cargo.toml` | Rust/Tauri package and dependencies | Yes | Tauri 2, LanceDB, PDFium, Tiny HTTP, plugin-store/http/dialog. |
| `src-tauri/tauri.conf.json` | Main Tauri app config | Yes | Defines frontend build hooks and bundle target. |
| `src-tauri/tauri.windows.conf.json` | Windows bundle resource config | Yes | Bundles `pdfium/pdfium.dll`. |
| `src-tauri/tauri.macos.conf.json` | macOS bundle resource config | Yes | Bundles PDFium dylib as framework. |
| `src-tauri/tauri.linux.conf.json` | Linux bundle resource config | Yes | Bundles `pdfium/libpdfium.so`. |
| `src-tauri/tauri.conf.windows.json` | Alternate Tauri config naming | No | Not used. |
| `src-tauri/tauri.conf.macos.json` | Alternate Tauri config naming | No | Not used. |
| `src-tauri/tauri.conf.linux.json` | Alternate Tauri config naming | No | Not used. |
| `extension/package.json` | Extension package scripts/deps | No | Extension is static Manifest V3 files. |
| `extension/manifest.json` | Browser extension manifest | Yes | Version `0.1.0`; release workflow syncs it from root package version. |
| `README.md` | Upstream product/build docs | Yes | Documents features and architecture; contains mojibake in this shell for some non-ASCII text. |
| `.github/workflows/ci.yml` | CI build workflow | Yes | Uses `npm install`, `npx vite build`, and `cargo build`. |
| `.github/workflows/build.yml` | Release packaging workflow | Yes | Tauri release packaging and extension zip upload on tags. |

## 4. Package Scripts Audit

| Script name | Command | Purpose | Executed in this audit | Result | Risk / notes |
|---|---|---|---:|---|---|
| install | `npm ci` | Deterministic install from `package-lock.json` | No | Not run | Recommended local install command. Previous P1-T001 session ran `npm.cmd ci` successfully. CI currently uses `npm install`, not `npm ci`. |
| `dev` | `vite` | Start Vite dev server | No | Not run | Long-running service; intentionally not executed. Tauri dev uses this through `beforeDevCommand`. |
| `typecheck` | `tsc --build --pretty` | TypeScript project typecheck | Yes | Pass | Strict TS config enabled. |
| `build` | `npm run typecheck && vite build` | Frontend production build | Yes | Pass | Emits large chunk and ineffective dynamic import warnings. Generates ignored `dist/`. |
| `preview` | `vite preview` | Serve production build locally | No | Not run | Long-running service; intentionally not executed. |
| `test` | `npm run test:mocks && npm run test:llm` | Full test suite, including real LLM tests | No | Not run | `test:llm` likely requires external/model configuration; not safe as default audit command. |
| `test:mocks` | `vitest run --exclude='**/*.real-llm.test.ts'` | Non-real-LLM Vitest suite | Yes | Pass | Requires native Vite/Tailwind helpers; ran successfully with approved elevated execution. |
| `test:llm` | `vitest run real-llm --no-file-parallelism --reporter=verbose` | Real LLM tests | No | Not run | Depends on real model endpoints/env; should stay gated. |
| `tauri` | `tauri` | Tauri CLI wrapper | No | Not run | Running bare CLI is not useful for audit; `tauri dev/build` are not separate npm scripts. |
| lint | None | Static linting | No | Missing | No lint script or ESLint config found. |
| extension | None | Browser extension build/package | No | Missing | Extension is static; packaging happens in release workflow via zip. |
| release/package/publish | None | Release publishing | No | Missing npm script | Release packaging lives in `.github/workflows/build.yml`; not executed. |

## 5. Executed Command Results

| Command | Result | Key output | Notes |
|---|---|---|---|
| `git status --short` | Pass | Empty output | Working tree was clean before this docs-only audit. |
| `node -v` | Pass | `v24.11.1` | Node is newer than CI's configured Node 20. |
| `npm -v` | Fail | PowerShell blocked `npm.ps1` | Environment issue, not project issue. Use `npm.cmd`. |
| `npm.cmd -v` | Pass | `11.6.2` | Used for npm commands in this Windows shell. |
| `npm.cmd run` | Pass | Listed `dev`, `typecheck`, `build`, `preview`, `test`, `test:mocks`, `test:llm`, `tauri` | Confirms no lint/release/extension scripts. |
| `npm.cmd run typecheck` | Pass | `tsc --build --pretty` exited 0 | Fresh result from this audit. |
| `npm.cmd run test:mocks` | Pass | `45 passed (45)`, `705 passed (705)` | Fresh result from this audit. |
| `npm.cmd run build` | Pass | `vite v8.0.3 building`, `3066 modules transformed`, `built in 1.41s` | Fresh result from this audit. Warnings noted below. |
| `git status --short --ignored node_modules dist build src-tauri/target` | Pass | `!! dist/`, `!! node_modules/` | Ignored generated directories exist for `dist/` and `node_modules/`; no tracked pollution. |
| `git check-ignore -v node_modules dist build src-tauri/target ...` | Pass | `node_modules/`, `dist/`, `*.tsbuildinfo`, `src-tauri/target/` matched | `build/` also returned an ignore match in this environment; no root `build/` directory exists. |

Build warnings from `npm.cmd run build`:

- `src/lib/project-store.ts`, `src/stores/update-store.ts`, `src/lib/search.ts`, `src/components/settings/llm-presets.ts`, `src/components/settings/preset-resolver.ts`, and `src/lib/update-check.ts` are dynamically imported but also statically imported elsewhere, so dynamic import does not split those modules.
- Main JS chunk is larger than 500 kB after minification: `dist/assets/index-*.js` around 1,589 kB, gzip around 476 kB.

These warnings do not block Phase 1 audit work, but they should be considered later for performance and CI warning policy.

## 6. Known Historical Results

Historical P1-T001 results, separate from this run:

- `npm.cmd ci` completed successfully after dependency install was allowed.
- `npm.cmd run typecheck` passed.
- `npm.cmd run test:mocks` passed: 45 test files, 705 tests.
- `npm.cmd run build` passed.

This audit reran the key validation commands fresh:

- `npm.cmd run typecheck`: passed.
- `npm.cmd run test:mocks`: passed, 45 files / 705 tests.
- `npm.cmd run build`: passed.

## 7. Build Artifacts and `.gitignore`

| Path / artifact | Ignored? | Evidence / notes |
|---|---:|---|
| `node_modules/` | Yes | `.gitignore` has `node_modules/`; `git status --ignored` shows `!! node_modules/`. |
| `dist/` | Yes | `.gitignore` has `dist/`; `npm.cmd run build` generated `dist/`, and Git still reports it ignored. |
| `dist-ssr/` | Yes | `.gitignore` has `dist-ssr/`; directory not present. |
| `*.tsbuildinfo` | Yes | `.gitignore` has `*.tsbuildinfo`. |
| `src-tauri/target/` | Yes | `.gitignore` has `src-tauri/target/`. |
| `target/` at repository root | Not explicitly audited as present | No root `target/` directory exists; explicit rule is scoped to `src-tauri/target/`. |
| `build/` | Ignored in current Git check | `git check-ignore -v build/` returned an ignore match, but no root `build/` directory exists and no root build output was produced. |
| `src-tauri/gen/` | Yes | `.gitignore` has `src-tauri/gen/`. |

No build artifact polluted the tracked Git working tree. After running the validation commands, `git status --short` remained empty before creating this audit document.

## 8. Local-first MVP Risk Assessment

| Risk area | Assessment | Notes |
|---|---|---|
| Default dependency on Docker | No default risk found | No Docker requirement in package scripts or Tauri config. |
| Default dependency on Postgres / Redis / Neo4j / Qdrant / Milvus / Elasticsearch | No default risk found | Runtime uses local files and optional LanceDB, not external services. |
| Default dependency on external cloud services | No hard default for local app build | App supports cloud LLM/search providers, but local build/test does not require them. |
| Default dependency on remote model provider | Not for build or mock tests | Real LLM tests and runtime model calls can require provider config; `test:mocks` avoids that. |
| Default startup requires network | Possible runtime check, not build blocker | `src/App.tsx` performs a delayed GitHub update check when enabled. Local app core should still run without required cloud services. |
| Default build requires network downloads | Only if dependencies/cargo crates are missing | `npm.cmd run build` used installed deps and did not require new downloads. Full Tauri/Rust build may fetch crates if not cached. |
| CI dependency determinism | Moderate risk | CI uses `npm install` instead of `npm ci`; lockfile exists. |
| Lockfile/package version drift | Moderate hygiene risk | `package.json` says `0.3.13`; `package-lock.json` root metadata shows `0.3.10`. Do not fix in this audit; create a separate dependency hygiene task if desired. |
| Lint coverage | Gap | No lint script/config found. TypeScript strict mode catches many issues but is not a linter. |

## 9. Follow-up Recommendations

P1-T003 Data Model Audit can proceed. No build blocker was found.

Recommended follow-up tasks:

1. Create a Build/CI hygiene task to align CI install behavior with the npm lockfile, preferably `npm ci`.
2. Create a dependency hygiene task to reconcile `package-lock.json` root version metadata with `package.json` without introducing unrelated dependency churn.
3. Add a lint strategy task if the project wants lint gating. This should decide whether to use ESLint, TypeScript-only checks, or another tool before editing package scripts.
4. Keep `test:llm` out of default local/CI gates unless a secure real-provider test environment is explicitly configured.
5. Add `npm.cmd run typecheck`, `npm.cmd run test:mocks`, and `npm.cmd run build` to future `docs/TEST_STRATEGY.md`.
6. Consider adding chunk-size and dynamic-import warning policy later, after Phase 1 audits are complete.
7. Consider adding CI coverage for Tauri/Rust checks in a clearer documented matrix. Current CI runs `npx vite build` and `cargo build`, while local package scripts only cover frontend build.

Commands that should be documented in future CI/test strategy:

- `npm ci`
- `npm.cmd run typecheck` on Windows, `npm run typecheck` elsewhere
- `npm.cmd run test:mocks` on Windows, `npm run test:mocks` elsewhere
- `npm.cmd run build` on Windows, `npm run build` elsewhere
- `cargo build` under `src-tauri`
- Future lint command if introduced

## 10. Modification Scope

This audit changed only:

- `docs/BUILD_AUDIT.md`

This audit did not modify:

- Business code
- `package.json`
- `package-lock.json`
- Any other lock file
- Tauri config
- CI workflows
- Browser extension files
- Dependencies

No destructive commands were run. No long-running dev server, GUI app, release command, deploy command, remote-mutating command, or dependency install/upgrade command was run in this audit.

