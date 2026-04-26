# Codex 执行型产品开发 Roadmap

**文档路径**：`docs/ROADMAP.md`  
**文档版本**：v2.0  
**项目名称**：本地优先个人 AI 知识库  
**主二开底座**：LLM Wiki  
**开发方式**：以 Codex 为核心编码执行工具，人工负责产品决策、架构把关、验收与发布  
**目标形态**：Windows/macOS 本地优先个人 AI 知识库桌面产品  
**相关文档**：

- `AGENTS.md`
- `docs/PRD.md`
- `docs/TECH_ARCHITECTURE.md`
- `docs/CODEX_PLAN.md`

---

## 1. Purpose

本文档是项目总控 Roadmap，用于约束 Codex 和人工协作完成整个产品开发。

它不是普通功能清单，而是一个面向 Codex 执行的工程治理文件，核心目标是明确：

1. 当前项目处于哪个阶段。
2. 每个阶段的入口条件和退出条件。
3. Codex 在每个阶段允许做什么、不允许做什么。
4. 每个任务如何拆成可执行、可测试、可回滚的单元。
5. 哪些节点必须人工评审。
6. 什么情况下必须暂停、回滚或重新设计。
7. 什么条件下可以进入 Alpha、MVP、Beta、Pro。

本项目开发必须遵循：

```text
先审计
→ 再定架构
→ 再做本地骨架
→ 再做证据链
→ 再做校对
→ 再做引用问答
→ 再做研究工作台
→ 再做导出迁移
→ 再做增强连接器
→ 最后做高级引擎
```

---

## 2. Version Gates

项目使用 Gate 机制控制推进节奏。

| Gate | 名称 | 含义 | 是否允许写业务功能 |
|---|---|---|---:|
| Gate 0 | Repository Ready | 仓库文档、规范、模板准备完成 | 否 |
| Gate 1 | Architecture Ready | 审计完成，架构边界、数据模型、API、测试策略确认 | 是 |
| Gate 2 | Alpha Ready | 本地资料采集、证据保存、校对、Wiki、引用问答可用 | 是 |
| Gate 3 | MVP Ready | 研究工作台、导出迁移、安全隐私底线完成 | 是 |
| Gate 4 | Beta Ready | 真实用户测试所需的采集、检索、日志、安装包能力完成 | 是 |
| Gate 5 | Pro Ready | 高级引擎和插件化能力可选启用 | 是 |

任何阶段如果未满足对应 Gate 的退出条件，不允许 Codex 擅自进入下一阶段。

---

## 3. Phase Overview

| Phase | 名称 | 目标 | 对应版本 |
|---:|---|---|---|
| Phase 0 | Repository Bootstrapping | 仓库规范、文档、Issue/PR 模板准备 | Gate 0 |
| Phase 1 | Base Code Audit | 审计 LLM Wiki 代码结构、构建、数据模型、模型调用 | Pre-Architecture |
| Phase 2 | Architecture Stabilization | 冻结模块边界、数据模型、API、测试策略 | Gate 1 |
| Phase 3 | Local Workspace Foundation | 本地 workspace、配置、SQLite、共享类型 | Architecture Alpha |
| Phase 4 | Evidence-first Ingestion | URL/文件导入、EvidenceStore、全文/摘要 | Ingestion Alpha |
| Phase 5 | Review + Wiki Ingest | Review Queue、校对台、Wiki 入库 | Knowledge Alpha |
| Phase 6 | Citation-grounded Q&A | chunk、evidence、搜索、引用式问答 | Gate 2 / Alpha |
| Phase 7 | Source Pack + Research Workspace | 项目、研究包、研究计划、研究报告回写 | Research Alpha |
| Phase 8 | Export / Migration / Safety | 导出、导入、重建索引、隐私与安全 | Gate 3 / MVP |
| Phase 9 | Beta Enhancements | 浏览器插件、RSS、视频、OCR、混合检索、图谱、日志 | Gate 4 / Beta |
| Phase 10 | Optional Advanced Engines | R2R、RAGFlow、ArchiveBox、Skill、私有化部署 | Gate 5 / Pro |

---

## 4. Tracks

为避免 Codex 任务交叉污染，所有任务必须归属于一个 Track。

| Track | 名称 | 职责 |
|---|---|---|
| Track A | Core Architecture | 数据模型、workspace、存储、检索、模型路由、插件接口 |
| Track B | User-facing Product | UI、Inbox、Review Console、Wiki、QA、Research Workspace |
| Track C | Quality / Safety / Release | 测试、日志、评测、安全、隐私、导出、打包发布 |

任务必须声明 Track。

---

## 5. Codex Task Standard Format

所有 Codex 任务必须使用以下格式：

```text
Task ID:
Phase:
Track:
Title:
Goal:
Context Docs:
Allowed Files:
Forbidden Files:
Implementation Requirements:
Validation Commands:
Expected Artifacts:
Definition of Done:
Rollback Plan:
```

### 5.1 Example

```text
Task ID: P4-T002
Phase: Phase 4 Evidence-first Ingestion
Track: Track A - Core Architecture
Title: Implement EvidenceStore minimal file layout

Goal:
Create a minimal EvidenceStore that writes source evidence into raw/sources/{source_id}.

Context Docs:
- docs/PRD.md
- docs/TECH_ARCHITECTURE.md
- docs/DATA_MODEL_SPEC.md
- AGENTS.md

Allowed Files:
- core/evidence/**
- core/shared-types/**
- tests/evidence/**

Forbidden Files:
- apps/desktop/**
- core/retrieval/**
- core/research/**
- package.json unless required and approved

Implementation Requirements:
1. Create source directory.
2. Write source.json.
3. Write original.html.
4. Write readable.md.
5. Write summary.md.
6. Write ingest.log.
7. Never delete raw files on failure.

Validation Commands:
- npm run typecheck
- npm test
- npm run lint

Expected Artifacts:
- EvidenceStore implementation
- Unit tests
- Updated docs if needed

Definition of Done:
- Tests pass
- Source files are written correctly
- Failure paths preserve raw data

Rollback Plan:
This task can be reverted by removing core/evidence changes and tests.
```

---

## 6. Phase 0：Repository Bootstrapping

### 6.1 Goal

让 Codex 有一个清晰、安全、可控的工作环境。

这个阶段不是产品功能开发，而是建立 Codex 运行所需的仓库规范。

### 6.2 Must-have Files

```text
AGENTS.md
docs/PRD.md
docs/TECH_ARCHITECTURE.md
docs/CODEX_PLAN.md
docs/ROADMAP.md
.github/pull_request_template.md
.github/ISSUE_TEMPLATE/codex_task.md
.github/ISSUE_TEMPLATE/bug_report.md
.github/ISSUE_TEMPLATE/architecture_change.md
```

### 6.3 Codex Allowed Actions

Codex 可以：

```text
检查文档是否存在
创建缺失的 docs 或 GitHub 模板文件
修正 Markdown 格式
输出 readiness report
```

### 6.4 Codex Forbidden Actions

Codex 禁止：

```text
修改业务代码
添加依赖
重构目录
修改 package scripts
接入任何模型服务
实现产品功能
```

### 6.5 Tasks

#### P0-T001：Verify repository documentation readiness

```text
Task ID: P0-T001
Phase: Phase 0 Repository Bootstrapping
Track: Track C - Quality / Safety / Release
Title: Verify repository documentation readiness

Goal:
Check whether the repository contains the required project control documents.

Context Docs:
- AGENTS.md
- docs/PRD.md
- docs/TECH_ARCHITECTURE.md
- docs/CODEX_PLAN.md
- docs/ROADMAP.md

Allowed Files:
- docs/DOCS_READINESS_REPORT.md

Forbidden Files:
- All source code files
- package.json
- lock files

Implementation Requirements:
1. Check whether the required documents exist.
2. Explain the role of each document.
3. Identify missing documents.
4. State whether the repository can enter Phase 1.

Validation Commands:
None required unless docs tooling exists.

Expected Artifacts:
- docs/DOCS_READINESS_REPORT.md

Definition of Done:
- Report exists.
- Report clearly states readiness.
- No business code changed.

Rollback Plan:
Delete docs/DOCS_READINESS_REPORT.md.
```

### 6.6 Exit Criteria

Gate 0 is reached only when:

```text
AGENTS.md exists
docs/PRD.md exists
docs/TECH_ARCHITECTURE.md exists
docs/CODEX_PLAN.md exists
docs/ROADMAP.md exists
Issue templates exist
PR template exists
Codex can read project documents
DOCS_READINESS_REPORT.md confirms readiness
```

---

## 7. Phase 1：Base Code Audit

### 7.1 Goal

让 Codex 彻底理解 LLM Wiki 当前代码，而不是直接写功能。

该阶段只允许输出审计文档，不允许修改业务代码。

### 7.2 Required Artifacts

```text
docs/AUDIT_LLM_WIKI.md
docs/BUILD_AUDIT.md
docs/DATA_MODEL_AUDIT.md
docs/MODEL_CALL_AUDIT.md
docs/FRONTEND_BACKEND_AUDIT.md
```

### 7.3 Codex Allowed Actions

Codex 可以：

```text
阅读源码
运行安装/构建/测试/lint/typecheck 命令
记录失败原因
输出审计文档
提出改造建议
```

### 7.4 Codex Forbidden Actions

Codex 禁止：

```text
重构代码
修复非阻塞 bug
添加新功能
引入新依赖
改变数据结构
修改 package scripts
删除文件
```

### 7.5 Tasks

#### P1-T001：Code Structure Audit

```text
Task ID: P1-T001
Phase: Phase 1 Base Code Audit
Track: Track A - Core Architecture
Title: Audit LLM Wiki code structure

Goal:
Analyze the current LLM Wiki repository structure, technology stack, entrypoints, and major modules.

Context Docs:
- AGENTS.md
- docs/PRD.md
- docs/TECH_ARCHITECTURE.md
- docs/CODEX_PLAN.md
- docs/ROADMAP.md

Allowed Files:
- docs/AUDIT_LLM_WIKI.md

Forbidden Files:
- All business code
- package.json
- lock files

Implementation Requirements:
Analyze:
1. Current technology stack.
2. Frontend entrypoint.
3. Backend or local service entrypoint.
4. Desktop shell if present.
5. Browser extension if present.
6. Wiki generation logic.
7. Review logic.
8. Deep Research logic.
9. Model call logic.
10. Data storage and index usage.
11. Reusable modules.
12. Modules that need refactoring.
13. Possible integration points for Workspace, Source, EvidenceStore, ModelRouter, Review Console, QA Pipeline.

Validation Commands:
None required.

Expected Artifacts:
- docs/AUDIT_LLM_WIKI.md

Definition of Done:
- Document exists.
- Analysis is specific to the repository.
- No code changed.

Rollback Plan:
Delete docs/AUDIT_LLM_WIKI.md.
```

#### P1-T002：Build Audit

```text
Task ID: P1-T002
Phase: Phase 1 Base Code Audit
Track: Track C - Quality / Safety / Release
Title: Audit build, test, lint, and typecheck commands

Goal:
Identify usable commands and environment requirements.

Allowed Files:
- docs/BUILD_AUDIT.md

Forbidden Files:
- Business code
- package.json
- lock files

Implementation Requirements:
1. Inspect package scripts.
2. Try install command if environment allows.
3. Run or identify dev/build/test/lint/typecheck commands.
4. Record failures without fixing unless instructed.
5. Record whether commands can run in Codex environment.

Expected Artifacts:
- docs/BUILD_AUDIT.md

Definition of Done:
- All available commands listed.
- Failures documented.
- No code changed.
```

#### P1-T003：Data Model Audit

```text
Task ID: P1-T003
Phase: Phase 1 Base Code Audit
Track: Track A - Core Architecture
Title: Audit existing data models

Goal:
Analyze how the current code handles raw sources, wiki pages, review, graph, search, and research.

Allowed Files:
- docs/DATA_MODEL_AUDIT.md

Forbidden Files:
- Business code
- Migrations
- Storage files

Expected Artifacts:
- docs/DATA_MODEL_AUDIT.md

Definition of Done:
- Existing data structures documented.
- Gaps from target model identified.
- Reuse and replacement candidates identified.
```

#### P1-T004：Model Call Audit

```text
Task ID: P1-T004
Phase: Phase 1 Base Code Audit
Track: Track A - Core Architecture
Title: Audit model call architecture

Goal:
Analyze how the current project calls LLMs, embeddings, web search, and deep research workflows.

Allowed Files:
- docs/MODEL_CALL_AUDIT.md

Forbidden Files:
- Business code
- API key config
- package.json

Expected Artifacts:
- docs/MODEL_CALL_AUDIT.md

Definition of Done:
- Existing providers documented.
- Prompt locations documented.
- API key storage documented.
- Model Router refactor path proposed.
```

#### P1-T005：Frontend / Backend Boundary Audit

```text
Task ID: P1-T005
Phase: Phase 1 Base Code Audit
Track: Track A - Core Architecture
Title: Audit frontend, backend, desktop, and extension boundaries

Goal:
Understand boundaries between frontend UI, backend/local service, desktop shell, browser extension, and file system access.

Allowed Files:
- docs/FRONTEND_BACKEND_AUDIT.md

Forbidden Files:
- Business code

Expected Artifacts:
- docs/FRONTEND_BACKEND_AUDIT.md

Definition of Done:
- Frontend/backend boundaries documented.
- Communication mechanisms documented.
- Risks and refactor suggestions listed.
```

### 7.6 Exit Criteria

Phase 1 is complete only when:

```text
All five audit docs exist
Build/test/lint/typecheck commands are known
Current architecture risks are documented
Integration points are identified
Human reviewer confirms whether to proceed with LLM Wiki
```

### 7.7 Stop Conditions

Pause the project if:

```text
The repository cannot build at all
The core code is too unstable to fork
The license or dependency risk is unacceptable
The data model is impossible to migrate
The desktop app cannot run on target platforms
```

---

## 8. Phase 2：Architecture Stabilization

### 8.1 Goal

把 Phase 1 的审计结果转化为稳定、可执行、可审查的架构计划。

该阶段的核心是定边界、定模型、定 API、定测试策略。

### 8.2 Required Artifacts

```text
docs/REFACTOR_PLAN.md
docs/MODULE_BOUNDARIES.md
docs/DATA_MODEL_SPEC.md
docs/API_CONTRACTS.md
docs/TEST_STRATEGY.md
```

### 8.3 Codex Allowed Actions

Codex 可以：

```text
生成架构文档
整理模块边界
定义数据模型
定义 API 草案
定义测试策略
```

### 8.4 Codex Forbidden Actions

Codex 禁止：

```text
实现业务代码
迁移数据库
修改模型调用
改 UI
引入依赖
```

### 8.5 Tasks

#### P2-T001：Generate Refactor Plan

```text
Task ID: P2-T001
Phase: Phase 2 Architecture Stabilization
Track: Track A - Core Architecture
Title: Generate refactor plan

Goal:
Convert audit results into an actionable refactor plan.

Context Docs:
- docs/AUDIT_LLM_WIKI.md
- docs/BUILD_AUDIT.md
- docs/DATA_MODEL_AUDIT.md
- docs/MODEL_CALL_AUDIT.md
- docs/FRONTEND_BACKEND_AUDIT.md
- docs/TECH_ARCHITECTURE.md

Allowed Files:
- docs/REFACTOR_PLAN.md

Forbidden Files:
- Business code

Implementation Requirements:
The refactor plan must answer:
1. Continue deep fork or partially extract modules?
2. Which modules should be preserved?
3. Which modules need adapters?
4. Which modules should be rewritten?
5. Which directories can be modified in Phase 3?
6. Which directories are forbidden until later?
7. What are the risks and rollback strategy?

Expected Artifacts:
- docs/REFACTOR_PLAN.md
```

#### P2-T002：Define Module Boundaries

```text
Task ID: P2-T002
Phase: Phase 2 Architecture Stabilization
Track: Track A - Core Architecture
Title: Define module boundaries

Allowed Files:
- docs/MODULE_BOUNDARIES.md

Implementation Requirements:
Define responsibilities, non-responsibilities, inputs, outputs, dependencies, and forbidden direct calls for:
- Workspace
- Source
- EvidenceStore
- Ingestion
- Review
- Wiki
- Retrieval
- ModelRouter
- Research
- Export
- Observability
```

#### P2-T003：Freeze Data Model Spec

```text
Task ID: P2-T003
Phase: Phase 2 Architecture Stabilization
Track: Track A - Core Architecture
Title: Create data model specification

Allowed Files:
- docs/DATA_MODEL_SPEC.md

Implementation Requirements:
Freeze these concepts:
- Workspace
- Source
- Evidence
- Chunk
- WikiPage
- Entity
- Relation
- Project
- SourcePack
- ResearchRun
- ReviewItem
- Job

For each concept define:
1. Purpose.
2. Required fields.
3. Optional fields.
4. File representation.
5. SQLite representation.
6. Lifecycle state.
```

#### P2-T004：Define API Contracts

```text
Task ID: P2-T004
Phase: Phase 2 Architecture Stabilization
Track: Track A - Core Architecture
Title: Create API contract document

Allowed Files:
- docs/API_CONTRACTS.md

Implementation Requirements:
Define first-stage API contracts for:
- Workspace API
- Source API
- Review API
- Wiki API
- Search API
- QA API
- Research API
- Export API
- Model API
```

#### P2-T005：Define Test Strategy

```text
Task ID: P2-T005
Phase: Phase 2 Architecture Stabilization
Track: Track C - Quality / Safety / Release
Title: Create test strategy

Allowed Files:
- docs/TEST_STRATEGY.md

Implementation Requirements:
Define:
1. Unit tests.
2. Integration tests.
3. E2E tests.
4. Fixture data.
5. Mock model provider.
6. Mock connector.
7. Import/export regression tests.
8. Citation validation tests.
9. Privacy and API key tests.
```

### 8.6 Gate 1：Architecture Ready

Gate 1 is reached only when:

```text
REFACTOR_PLAN.md exists and is approved
MODULE_BOUNDARIES.md exists and is approved
DATA_MODEL_SPEC.md exists and is approved
API_CONTRACTS.md exists and is approved
TEST_STRATEGY.md exists and is approved
Core concepts are frozen
Allowed directories for Phase 3 are clear
```

No implementation work should begin before Gate 1.

---

## 9. Phase 3：Local Workspace Foundation

### 9.1 Goal

建立最小本地知识库骨架。

核心目标：

```text
一个本地 App
一个本地知识库目录
一个统一数据模型
一个本地 metadata store
```

### 9.2 Must-have Capabilities

```text
WorkspaceManager
Workspace directory structure
manifest.json
config/*.json
SQLite metadata DB
migration system
shared types
basic tests
```

### 9.3 Tasks

#### P3-T001：Shared Types

```text
Task ID: P3-T001
Phase: Phase 3 Local Workspace Foundation
Track: Track A - Core Architecture
Title: Implement shared core types

Context Docs:
- docs/DATA_MODEL_SPEC.md
- docs/MODULE_BOUNDARIES.md
- docs/TECH_ARCHITECTURE.md

Allowed Files:
- core/shared-types/**
- packages/shared-types/**
- tests/shared-types/**

Forbidden Files:
- apps/desktop/**
- core/ingestion/**
- core/retrieval/**
- core/research/**
- package.json unless approved

Implementation Requirements:
Implement types for:
- Workspace
- Source
- Evidence
- Chunk
- WikiPage
- Entity
- Relation
- Project
- SourcePack
- ResearchRun
- ReviewItem
- Job

Validation Commands:
- npm run typecheck
- npm test

Definition of Done:
- Types are exported from a single index.
- Tests or type tests exist.
- No business logic implemented.
```

#### P3-T002：Workspace Directory Initializer

```text
Task ID: P3-T002
Phase: Phase 3 Local Workspace Foundation
Track: Track A - Core Architecture
Title: Implement WorkspaceManager directory initializer

Allowed Files:
- core/workspace/**
- tests/workspace/**

Implementation Requirements:
1. Create workspace directory.
2. Initialize manifest.json.
3. Initialize config, raw, wiki, index, db, review, exports, logs directories.
4. Open existing workspace.
5. Provide getCurrentWorkspace.

Definition of Done:
- Can create a valid workspace in tests.
- Can reopen an existing workspace.
- Does not depend on cloud services.
```

#### P3-T003：Config System

```text
Task ID: P3-T003
Phase: Phase 3 Local Workspace Foundation
Track: Track A - Core Architecture
Title: Implement local config system

Allowed Files:
- core/config/**
- tests/config/**

Implementation Requirements:
Implement read/write/default handling for:
- workspace.json
- models.json
- connectors.json
- privacy.json
- plugins.json

Definition of Done:
- Defaults are created.
- Config can be updated.
- API keys are not stored in plain config files.
- Secure storage interface is reserved.
```

#### P3-T004：SQLite Metadata Store

```text
Task ID: P3-T004
Phase: Phase 3 Local Workspace Foundation
Track: Track A - Core Architecture
Title: Implement SQLite metadata store

Allowed Files:
- core/storage/**
- core/db/**
- tests/storage/**
- migrations/**

Implementation Requirements:
Create tables for:
- sources
- evidences
- chunks
- wiki_pages
- entities
- relations
- jobs

Definition of Done:
- Migrations run.
- Database initializes in workspace.
- Basic CRUD test passes.
```

#### P3-T005：Workspace Smoke Test

```text
Task ID: P3-T005
Phase: Phase 3 Local Workspace Foundation
Track: Track C - Quality / Safety / Release
Title: Add workspace smoke test

Allowed Files:
- tests/**
- docs/PHASE_3_VALIDATION.md

Implementation Requirements:
Test:
1. Create workspace.
2. Initialize DB.
3. Write config.
4. Reopen workspace.
5. Verify directory structure.

Definition of Done:
- Smoke test passes.
- Validation document exists.
```

### 9.4 Exit Criteria

Phase 3 is complete when:

```text
Workspace can be created
Workspace can be reopened
metadata.sqlite can be initialized
workspace config can be read/written
shared types exist
tests pass
original LLM Wiki behavior is not broken
```

### 9.5 Forbidden Shortcuts

Codex must not:

```text
Refactor the full UI
Add R2R/RAGFlow/ArchiveBox
Add chat connectors
Add full GraphRAG
Add cloud-only storage
```

---

## 10. Phase 4：Evidence-first Ingestion

### 10.1 Goal

实现最小资料入库链路。

```text
URL / File
→ SourceDraft
→ Source
→ EvidenceStore
→ readable.md
→ summary.md
→ ReviewItem
```

### 10.2 Must-have Capabilities

```text
SourceRepository
EvidenceStore
URL import
File import
WebContentExtractor
SummaryGenerator
IngestionJob
ingest.log
ReviewItem creation
```

### 10.3 Tasks

#### P4-T001：SourceRepository

```text
Task ID: P4-T001
Phase: Phase 4 Evidence-first Ingestion
Track: Track A - Core Architecture
Title: Implement SourceRepository

Allowed Files:
- core/ingestion/**
- core/storage/**
- core/shared-types/**
- tests/ingestion/**

Forbidden Files:
- apps/desktop/**
- core/retrieval/**
- core/research/**

Implementation Requirements:
Implement:
1. createSource
2. getSourceById
3. listSources
4. updateSourceStatus
5. deleteSource
6. findDuplicateByHash

Definition of Done:
- Source metadata is stored in SQLite.
- source.json can be written.
- Tests pass.
```

#### P4-T002：EvidenceStore

```text
Task ID: P4-T002
Phase: Phase 4 Evidence-first Ingestion
Track: Track A - Core Architecture
Title: Implement EvidenceStore minimal file layout

Allowed Files:
- core/evidence/**
- tests/evidence/**

Implementation Requirements:
1. Create raw/sources/{source_id}/.
2. Write source.json.
3. Write original.html.
4. Write readable.md.
5. Write summary.md.
6. Write ingest.log.
7. Never delete raw files on failure.

Definition of Done:
- Files are written correctly.
- Failure paths preserve raw data.
- Tests pass.
```

#### P4-T003：URL Import Raw Capture

```text
Task ID: P4-T003
Phase: Phase 4 Evidence-first Ingestion
Track: Track A - Core Architecture
Title: Implement minimal URL import raw capture

Allowed Files:
- core/ingestion/**
- core/evidence/**
- tests/ingestion/**

Implementation Requirements:
1. Accept URL input.
2. Fetch HTML.
3. Create Source.
4. Save original.html.
5. Save source.json.
6. Save ingest.log.
7. Do not require summary yet.

Definition of Done:
- URL import creates a Source.
- original.html is preserved.
- Failure is logged.
```

#### P4-T004：WebContentExtractor

```text
Task ID: P4-T004
Phase: Phase 4 Evidence-first Ingestion
Track: Track A - Core Architecture
Title: Implement WebContentExtractor

Allowed Files:
- core/ingestion/**
- tests/ingestion/**

Implementation Requirements:
1. Extract title.
2. Extract readable HTML.
3. Convert to readable Markdown.
4. Preserve links.
5. Provide fallback when extraction fails.

Definition of Done:
- readable.md can be generated.
- Tests include sample HTML.
```

#### P4-T005：File Import

```text
Task ID: P4-T005
Phase: Phase 4 Evidence-first Ingestion
Track: Track A - Core Architecture
Title: Implement minimal file import

Allowed Files:
- core/ingestion/**
- core/evidence/**
- tests/ingestion/**

Implementation Requirements:
Support:
- .md
- .txt
- .pdf as raw preserved file

Definition of Done:
- md/txt generate readable.md.
- pdf is preserved as raw file.
- Source is created.
```

#### P4-T006：SummaryGenerator with Mock Model

```text
Task ID: P4-T006
Phase: Phase 4 Evidence-first Ingestion
Track: Track A - Core Architecture
Title: Implement SummaryGenerator with mock model

Allowed Files:
- core/model-router/**
- core/ingestion/**
- tests/model-router/**
- tests/ingestion/**

Implementation Requirements:
1. Generate summary.md from readable.md.
2. Use Model Router abstraction.
3. Provide mock provider for tests.
4. Summary failure must not fail Source creation.

Definition of Done:
- summary.md can be generated.
- Mock model tests pass.
```

#### P4-T007：ReviewItem Creation after Import

```text
Task ID: P4-T007
Phase: Phase 4 Evidence-first Ingestion
Track: Track A - Core Architecture
Title: Create ReviewItem after import

Allowed Files:
- core/review/**
- core/ingestion/**
- tests/review/**
- tests/ingestion/**

Implementation Requirements:
1. After successful Source import, create ReviewItem.
2. Default status: pending_review.
3. Link ReviewItem to Source.

Definition of Done:
- Imported Source appears in Review Queue.
- Tests pass.
```

### 10.4 Exit Criteria

Phase 4 is complete when:

```text
URL input creates Source
original.html is saved
readable.md is generated
summary.md is generated
source.json exists
ingest.log exists
file import works for md/txt/pdf
ReviewItem is created
failures preserve raw data
tests cover URL and file import
```

### 10.5 Forbidden Shortcuts

Codex must not:

```text
Build full browser extension
Build video processor
Build WeChat/Telegram connectors
Build advanced RAG
Build graph
Use unreviewed sources in formal QA by default
```

---

## 11. Phase 5：Review + Wiki Ingest

### 11.1 Goal

让资料经过人工校对后再变成 Wiki。

```text
ReviewItem
→ approve / reject / regenerate
→ SourceToWiki
→ WikiPage
```

### 11.2 Must-have Capabilities

```text
ReviewRepository
Review Queue UI
Review Detail UI
Patch history
Approve / reject
Regenerate summary
WikiPageRepository
SourceToWikiIngestor
Wiki page markdown writer
Wiki list/detail UI
```

### 11.3 Tasks

#### P5-T001：ReviewRepository

```text
Task ID: P5-T001
Phase: Phase 5 Review + Wiki Ingest
Track: Track A - Core Architecture
Title: Implement ReviewRepository

Allowed Files:
- core/review/**
- core/storage/**
- tests/review/**

Implementation Requirements:
1. createReviewItem
2. getReviewItem
3. listReviewItems
4. updateReviewStatus
5. link ReviewItem to Source

Definition of Done:
- ReviewItem CRUD works.
- Tests pass.
```

#### P5-T002：Review State Machine

```text
Task ID: P5-T002
Phase: Phase 5 Review + Wiki Ingest
Track: Track A - Core Architecture
Title: Implement Review state machine

Allowed Files:
- core/review/**
- tests/review/**

Implementation Requirements:
Support states:
- pending_review
- approved
- rejected
- needs_regeneration

Definition of Done:
- Invalid transitions are blocked.
- Valid transitions pass tests.
```

#### P5-T003：Review Queue UI

```text
Task ID: P5-T003
Phase: Phase 5 Review + Wiki Ingest
Track: Track B - User-facing Product
Title: Implement Review Queue UI

Allowed Files:
- apps/desktop/**
- packages/ui/**
- core/review/** only if required

Implementation Requirements:
1. Show pending review list.
2. Filter by status.
3. Open review detail.

Definition of Done:
- User can see imported pending sources.
```

#### P5-T004：Review Detail UI

```text
Task ID: P5-T004
Phase: Phase 5 Review + Wiki Ingest
Track: Track B - User-facing Product
Title: Implement Review Detail UI

Implementation Requirements:
1. Show readable.md.
2. Show summary.md.
3. Edit title, summary, tags.
4. Approve.
5. Reject.
6. Request regeneration.

Definition of Done:
- User can approve/reject a source.
- Edits persist.
```

#### P5-T005：Patch History

```text
Task ID: P5-T005
Phase: Phase 5 Review + Wiki Ingest
Track: Track A - Core Architecture
Title: Implement review patch history

Implementation Requirements:
1. Record before/after changes.
2. Record operator and timestamp.
3. Provide read history method.
4. Reserve rollback method.

Definition of Done:
- Manual edits are recorded.
```

#### P5-T006：WikiPageRepository

```text
Task ID: P5-T006
Phase: Phase 5 Review + Wiki Ingest
Track: Track A - Core Architecture
Title: Implement WikiPageRepository

Implementation Requirements:
1. createWikiPage.
2. listWikiPages.
3. getWikiPage.
4. updateWikiPage.
5. Save page as Markdown file.
6. Store metadata in SQLite.

Definition of Done:
- Wiki page can be created and read.
```

#### P5-T007：SourceToWikiIngestor

```text
Task ID: P5-T007
Phase: Phase 5 Review + Wiki Ingest
Track: Track A - Core Architecture
Title: Implement SourceToWikiIngestor

Implementation Requirements:
1. Only approved Source can become WikiPage.
2. Generate Markdown with YAML frontmatter.
3. Include source_id.
4. Include summary.
5. Include key points.
6. Preserve source reference.

Definition of Done:
- Approved source generates a Wiki page.
```

#### P5-T008：Wiki UI

```text
Task ID: P5-T008
Phase: Phase 5 Review + Wiki Ingest
Track: Track B - User-facing Product
Title: Implement Wiki list and detail UI

Implementation Requirements:
1. List Wiki pages.
2. Open Markdown page.
3. Edit and save.
4. Show linked sources.

Definition of Done:
- User can browse and edit Wiki pages.
```

### 11.4 Exit Criteria

Phase 5 is complete when:

```text
Source enters pending_review
User can edit summary and tags
User can approve or reject
Patch history exists
Approved source generates WikiPage
WikiPage is Markdown
WikiPage preserves source_id
Wiki UI works
```

### 11.5 Non-negotiable Rules

```text
summary cannot overwrite original evidence
unapproved source cannot create formal WikiPage by default
WikiPage must be stored as Markdown
WikiPage must retain source_id
manual edits must be traceable
```

---

## 12. Phase 6：Citation-grounded Q&A

### 12.1 Goal

实现可信问答，而不是普通聊天。

```text
Wiki / Source
→ Chunk
→ Evidence
→ Search
→ CitationPack
→ Answer
→ CitationValidation
```

### 12.2 Must-have Capabilities

```text
MarkdownChunker
EvidenceGenerator
FTS Search
SearchService
CitationPackBuilder
QAPipeline
CitationValidation
QA UI
Citation jump
```

### 12.3 Tasks

#### P6-T001：MarkdownChunker

```text
Task ID: P6-T001
Phase: Phase 6 Citation-grounded Q&A
Track: Track A - Core Architecture
Title: Implement MarkdownChunker

Implementation Requirements:
1. Chunk by headings and paragraphs.
2. Preserve source_id.
3. Preserve section_title.
4. Preserve offsets when possible.
5. Write chunks.jsonl.
6. Store chunks in SQLite.

Definition of Done:
- readable.md can be chunked.
- Tests pass.
```

#### P6-T002：EvidenceGenerator

```text
Task ID: P6-T002
Phase: Phase 6 Citation-grounded Q&A
Track: Track A - Core Architecture
Title: Generate Evidence from chunks

Implementation Requirements:
1. Each chunk should create at least one text Evidence.
2. Evidence must link to source_id and chunk_id.
3. Evidence should preserve location metadata when available.

Definition of Done:
- Evidence rows exist for chunks.
```

#### P6-T003：FTS Index

```text
Task ID: P6-T003
Phase: Phase 6 Citation-grounded Q&A
Track: Track A - Core Architecture
Title: Implement basic full-text search index

Implementation Requirements:
1. Index chunks.
2. Search by query.
3. Filter by source/project/source pack if available.
4. Rebuild index.

Definition of Done:
- Search returns relevant chunks.
```

#### P6-T004：CitationPackBuilder

```text
Task ID: P6-T004
Phase: Phase 6 Citation-grounded Q&A
Track: Track A - Core Architecture
Title: Implement CitationPackBuilder

Implementation Requirements:
1. Convert search results to CitationPack.
2. Include evidence_id.
3. Include source_id.
4. Include text and location.
5. Do not fabricate missing evidence.

Definition of Done:
- QA pipeline can consume CitationPack.
```

#### P6-T005：QAPipeline

```text
Task ID: P6-T005
Phase: Phase 6 Citation-grounded Q&A
Track: Track A - Core Architecture
Title: Implement source-grounded QA pipeline

Implementation Requirements:
1. Accept user question.
2. Search evidence.
3. Build CitationPack.
4. Call ModelRouter.
5. Require evidence-grounded answer.
6. Return answer + citations.

Definition of Done:
- QA returns citations.
- No evidence results in uncertainty response.
```

#### P6-T006：CitationValidation

```text
Task ID: P6-T006
Phase: Phase 6 Citation-grounded Q&A
Track: Track A - Core Architecture
Title: Implement citation validation

Implementation Requirements:
1. Check evidence IDs exist.
2. Check claims reference evidence.
3. Mark unsupported claims.
4. Return uncertainty when evidence is insufficient.

Definition of Done:
- Invalid citation IDs are rejected.
- Unsupported answers are flagged.
```

#### P6-T007：QA UI

```text
Task ID: P6-T007
Phase: Phase 6 Citation-grounded Q&A
Track: Track B - User-facing Product
Title: Implement QA UI

Implementation Requirements:
1. Input question.
2. Show answer.
3. Show citations.
4. Click citation to open source.
5. Show uncertainty state.

Definition of Done:
- User can ask and inspect evidence.
```

### 12.4 Gate 2：Alpha Ready

Gate 2 is reached when:

```text
Workspace works
URL / file import works
Evidence is preserved
Summary is generated
Review works
Wiki ingest works
Citation-grounded QA works
No evidence leads to uncertainty
Citations are clickable
```

Alpha release can begin after Gate 2.

---

## 13. Phase 7：Source Pack + Research Workspace

### 13.1 Goal

实现 NotebookLM 式的研究包和研究流程。

```text
Project
→ SourcePack
→ ResearchPlan
→ Evidence Retrieval
→ Intermediate Notes
→ Report
→ Wiki Write-back
```

### 13.2 Must-have Capabilities

```text
ProjectRepository
SourcePackRepository
Scoped search
ResearchPlanner
ResearchRunner
ResearchStep log
Research report
Citation validation
Wiki write-back
Research workspace UI
```

### 13.3 Tasks

#### P7-T001：ProjectRepository

```text
Task ID: P7-T001
Phase: Phase 7 Source Pack + Research Workspace
Track: Track A - Core Architecture
Title: Implement ProjectRepository

Implementation Requirements:
1. createProject.
2. listProjects.
3. addSourceToProject.
4. removeSourceFromProject.
5. listProjectSources.
6. deleteProject.

Definition of Done:
- Project can group Sources.
```

#### P7-T002：SourcePackRepository

```text
Task ID: P7-T002
Phase: Phase 7 Source Pack + Research Workspace
Track: Track A - Core Architecture
Title: Implement SourcePackRepository

Implementation Requirements:
1. createSourcePack.
2. addSources.
3. removeSources.
4. listSourcePacks.
5. getSourcePackScope.

Definition of Done:
- SourcePack can constrain search scope.
```

#### P7-T003：Scoped Search

```text
Task ID: P7-T003
Phase: Phase 7 Source Pack + Research Workspace
Track: Track A - Core Architecture
Title: Implement scoped search

Implementation Requirements:
Search must support:
1. Global scope.
2. Project scope.
3. SourcePack scope.
4. Source scope.

Definition of Done:
- QA can run within SourcePack.
```

#### P7-T004：ResearchPlanner

```text
Task ID: P7-T004
Phase: Phase 7 Source Pack + Research Workspace
Track: Track A - Core Architecture
Title: Implement ResearchPlanner

Implementation Requirements:
1. Accept research goal.
2. Accept SourcePack.
3. Generate sub-questions.
4. Generate expected outputs.
5. Identify potential gaps.

Definition of Done:
- Research plan is generated through ModelRouter.
```

#### P7-T005：ResearchRunner

```text
Task ID: P7-T005
Phase: Phase 7 Source Pack + Research Workspace
Track: Track A - Core Architecture
Title: Implement ResearchRunner

Implementation Requirements:
1. Execute sub-question retrieval.
2. Generate intermediate notes.
3. Synthesize final report.
4. Store citations.
5. Store ResearchRun.

Definition of Done:
- ResearchRun has steps, outputs, citations.
```

#### P7-T006：Research Workspace UI

```text
Task ID: P7-T006
Phase: Phase 7 Source Pack + Research Workspace
Track: Track B - User-facing Product
Title: Implement Research Workspace UI

Implementation Requirements:
1. Input research goal.
2. Select SourcePack.
3. Generate plan.
4. Confirm plan.
5. Run research.
6. Show steps, notes, citations, report.

Definition of Done:
- User can complete a basic research workflow.
```

#### P7-T007：Research Report Write-back

```text
Task ID: P7-T007
Phase: Phase 7 Source Pack + Research Workspace
Track: Track A - Core Architecture
Title: Write research report back to Wiki

Implementation Requirements:
1. Save report to wiki/research/{id}.md.
2. Create WikiPage record.
3. Link to Project.
4. Preserve citations.

Definition of Done:
- Research report becomes WikiPage.
```

### 13.4 Exit Criteria

Phase 7 is complete when:

```text
User can create Project
User can create SourcePack
QA can be limited to SourcePack
Research plan can be generated
Research report can be generated
Research report has citations
Research report can be written back to Wiki
Research process is traceable
```

---

## 14. Phase 8：Export / Migration / Safety

### 14.1 Goal

完成 MVP 之前必须先做导出迁移和安全底线。

对于本产品来说，没有导出迁移就不算 MVP，因为它是长期个人知识资产库。

### 14.2 Must-have Capabilities

```text
ExportService
ImportService minimal
rebuild_index.md
API key security audit
PrivacyMode
Local-only project setting
Query logs minimal
Ingestion logs UI
```

### 14.3 Tasks

#### P8-T001：ExportService

```text
Task ID: P8-T001
Phase: Phase 8 Export / Migration / Safety
Track: Track C - Quality / Safety / Release
Title: Implement full ExportService

Implementation Requirements:
Export:
1. manifest.json.
2. raw/.
3. wiki/.
4. projects/.
5. research/.
6. chunks.jsonl.
7. citations.jsonl.
8. metadata dump.
9. rebuild_index.md.

Definition of Done:
- Workspace can be exported as zip or folder.
- API keys are excluded by default.
```

#### P8-T002：Project Export

```text
Task ID: P8-T002
Phase: Phase 8 Export / Migration / Safety
Track: Track C - Quality / Safety / Release
Title: Implement project export

Implementation Requirements:
1. Export selected project sources.
2. Export project Wiki pages.
3. Export project research reports.
4. Preserve citations.

Definition of Done:
- Project export can be imported independently later.
```

#### P8-T003：ImportService Minimal

```text
Task ID: P8-T003
Phase: Phase 8 Export / Migration / Safety
Track: Track C - Quality / Safety / Release
Title: Implement minimal ImportService

Implementation Requirements:
1. Read export manifest.
2. Copy raw and wiki.
3. Rebuild SQLite metadata.
4. Rebuild FTS index.

Definition of Done:
- Exported workspace can be imported into a new workspace.
```

#### P8-T004：API Key Security Audit

```text
Task ID: P8-T004
Phase: Phase 8 Export / Migration / Safety
Track: Track C - Quality / Safety / Release
Title: Audit API key security

Allowed Files:
- docs/SECURITY_REVIEW.md
- security-related code if fix is explicitly required

Implementation Requirements:
1. Confirm API keys are not logged.
2. Confirm API keys are not exported.
3. Confirm secure storage abstraction exists.
4. Identify risks.

Definition of Done:
- SECURITY_REVIEW.md exists.
- Critical leaks are fixed or documented.
```

#### P8-T005：PrivacyMode

```text
Task ID: P8-T005
Phase: Phase 8 Export / Migration / Safety
Track: Track C - Quality / Safety / Release
Title: Implement PrivacyMode

Implementation Requirements:
Support:
1. local_only.
2. allow_cloud.
3. ask_every_time.

Definition of Done:
- local_only blocks cloud model calls.
- UI or API shows clear reason.
```

#### P8-T006：Logs UI Minimal

```text
Task ID: P8-T006
Phase: Phase 8 Export / Migration / Safety
Track: Track B - User-facing Product
Title: Implement minimal logs UI

Implementation Requirements:
1. Show ingestion logs.
2. Show query logs if available.
3. Show model call metadata without private content where possible.

Definition of Done:
- User can inspect source ingestion failures.
```

### 14.4 Gate 3：MVP Ready

MVP is reached only when:

```text
Can import sources
Can preserve evidence
Can review sources
Can create Wiki pages
Can answer with citations
Can create SourcePack
Can run research
Can export workspace
Can import workspace
Can rebuild index
API keys are not leaked
Cloud calls are controlled by privacy mode
```

---

## 15. Phase 9：Beta Enhancements

### 15.1 Goal

提升真实用户可用性。

### 15.2 Feature Scope

```text
Enhanced browser extension
RSS connector
Telegram or Email connector
Video link processor
Whisper adapter
OCR adapter
Image description
Hybrid search
Reranker
Entity extraction
Graph view
Feedback
Eval cases
Installer packaging
```

### 15.3 Track B：Collection Enhancements

#### P9-B001：Enhanced Browser Extension

```text
Task ID: P9-B001
Phase: Phase 9 Beta Enhancements
Track: Track B - User-facing Product
Title: Enhance browser extension capture

Implementation Requirements:
1. Save current page.
2. Save selected text.
3. Save images.
4. Run local Readability extraction when possible.
5. Send to local app.
6. Show save status.

Definition of Done:
- Browser extension provides low-friction capture.
```

#### P9-B002：RSS Connector

```text
Task ID: P9-B002
Phase: Phase 9 Beta Enhancements
Track: Track A - Core Architecture
Title: Implement RSS connector

Implementation Requirements:
1. Add RSS feed.
2. Pull new items.
3. Deduplicate.
4. Send entries to Inbox.

Definition of Done:
- RSS items become SourceDrafts.
```

#### P9-B003：Telegram or Email Connector

```text
Task ID: P9-B003
Phase: Phase 9 Beta Enhancements
Track: Track A - Core Architecture
Title: Implement one message-based connector

Implementation Requirements:
Implement either Telegram Bot or Email webhook:
1. Receive URL or text.
2. Normalize to SourceDraft.
3. Send to Ingestion Queue.
4. Save source context.

Definition of Done:
- At least one message-based connector works.
```

### 15.4 Track A：Retrieval Enhancements

#### P9-A001：VectorIndex Abstraction

```text
Task ID: P9-A001
Phase: Phase 9 Beta Enhancements
Track: Track A - Core Architecture
Title: Implement VectorIndex abstraction

Implementation Requirements:
1. indexChunkEmbedding.
2. searchSimilar.
3. deleteSourceEmbeddings.
4. rebuildVectorIndex.
5. Use mock or lightweight local implementation first.

Definition of Done:
- HybridSearch can call vector index.
```

#### P9-A002：Embedding Adapter

```text
Task ID: P9-A002
Phase: Phase 9 Beta Enhancements
Track: Track A - Core Architecture
Title: Add embedding support to ModelRouter

Implementation Requirements:
1. OpenAI-compatible embedding.
2. Local embedding provider placeholder.
3. Respect privacy mode.

Definition of Done:
- Chunks can receive embeddings.
```

#### P9-A003：Hybrid Search

```text
Task ID: P9-A003
Phase: Phase 9 Beta Enhancements
Track: Track A - Core Architecture
Title: Implement HybridSearchService

Implementation Requirements:
1. FTS/BM25 search.
2. Vector search.
3. Merge candidates.
4. Apply metadata filters.
5. Return ranked results.

Definition of Done:
- QA can use hybrid search.
```

#### P9-A004：Reranker Interface

```text
Task ID: P9-A004
Phase: Phase 9 Beta Enhancements
Track: Track A - Core Architecture
Title: Implement Reranker interface

Implementation Requirements:
1. Mock reranker.
2. Model-based reranker placeholder.
3. Optional rerank step in QA.

Definition of Done:
- Rerank can be enabled/disabled.
```

#### P9-A005：Entity Extraction

```text
Task ID: P9-A005
Phase: Phase 9 Beta Enhancements
Track: Track A - Core Architecture
Title: Implement EntityExtractor

Implementation Requirements:
1. Extract entities from summary or chunks.
2. Extract relations.
3. Save confidence.
4. Default human_verified=false.
5. Make items reviewable.

Definition of Done:
- Entities and relations are stored.
```

#### P9-A006：Graph View

```text
Task ID: P9-A006
Phase: Phase 9 Beta Enhancements
Track: Track B - User-facing Product
Title: Implement basic graph view

Implementation Requirements:
1. Show entity nodes.
2. Show relation edges.
3. Click node to view related sources.
4. Filter by project.

Definition of Done:
- Basic graph is usable.
```

### 15.5 Track C：Quality and Release

#### P9-C001：Query Logs

```text
Task ID: P9-C001
Phase: Phase 9 Beta Enhancements
Track: Track C - Quality / Safety / Release
Title: Implement query logs

Implementation Requirements:
Record:
1. Query.
2. Scope.
3. Retrieved chunks.
4. Used evidences.
5. Model.
6. Latency.
7. Token usage if available.

Definition of Done:
- Query logs can be inspected.
```

#### P9-C002：Feedback

```text
Task ID: P9-C002
Phase: Phase 9 Beta Enhancements
Track: Track C - Quality / Safety / Release
Title: Implement QA feedback

Implementation Requirements:
Allow user to mark:
1. Useful.
2. Not helpful.
3. Citation wrong.
4. Answer inaccurate.

Definition of Done:
- Feedback is saved.
```

#### P9-C003：Eval Cases

```text
Task ID: P9-C003
Phase: Phase 9 Beta Enhancements
Track: Track C - Quality / Safety / Release
Title: Save QA as eval case

Implementation Requirements:
1. Save question.
2. Save expected sources.
3. Save answer notes.
4. Support future regression testing.

Definition of Done:
- Eval cases are persisted.
```

#### P9-C004：Packaging Audit

```text
Task ID: P9-C004
Phase: Phase 9 Beta Enhancements
Track: Track C - Quality / Safety / Release
Title: Audit desktop packaging

Allowed Files:
- docs/RELEASE_BUILD.md
- packaging config only if required and approved

Implementation Requirements:
Document:
1. Windows packaging.
2. macOS packaging.
3. Signing requirements.
4. Auto-update options.
5. Known risks.

Definition of Done:
- RELEASE_BUILD.md exists.
```

### 15.6 Gate 4：Beta Ready

Beta is reached when:

```text
Installers can be tested
Browser extension works
At least one automatic connector works
Video/audio basic processing works or is documented as deferred
Hybrid search works
Basic graph works
Query logs and feedback work
Privacy mode works
Beta checklist is complete
```

---

## 16. Phase 10：Optional Advanced Engines

### 16.1 Goal

高级能力插件化，不影响普通用户默认体验。

### 16.2 Plugin Order

```text
EngineAdapter abstraction
PluginRegistry
R2R Adapter
RAGFlow Adapter
ArchiveBox Adapter
Skill Runtime
Advanced Research Skills
Private deployment mode
```

### 16.3 Tasks

#### P10-T001：EngineAdapter Abstraction

```text
Task ID: P10-T001
Phase: Phase 10 Optional Advanced Engines
Track: Track A - Core Architecture
Title: Implement EngineAdapter abstraction

Implementation Requirements:
Define:
1. status.
2. ingest.
3. search.
4. ask.
5. buildGraph.
6. health check.

Definition of Done:
- Optional engines can be registered without changing core QA.
```

#### P10-T002：PluginRegistry

```text
Task ID: P10-T002
Phase: Phase 10 Optional Advanced Engines
Track: Track A - Core Architecture
Title: Implement PluginRegistry

Implementation Requirements:
1. Register plugin.
2. Enable/disable plugin.
3. Check plugin status.
4. Store plugin config.
5. Plugin failure must not break core app.

Definition of Done:
- Plugins can be toggled.
```

#### P10-T003：R2R Adapter

```text
Task ID: P10-T003
Phase: Phase 10 Optional Advanced Engines
Track: Track A - Core Architecture
Title: Implement R2R Adapter

Implementation Requirements:
1. Configure R2R base URL.
2. Check connection.
3. Sync Source/Chunk metadata.
4. Use R2R search optionally.
5. Keep local EvidenceStore as source of truth.

Definition of Done:
- R2R can be enabled as optional search engine.
```

#### P10-T004：RAGFlow Adapter

```text
Task ID: P10-T004
Phase: Phase 10 Optional Advanced Engines
Track: Track A - Core Architecture
Title: Implement RAGFlow Adapter design and minimal connector

Implementation Requirements:
1. Configure endpoint.
2. Check connection.
3. Send complex document for parsing when enabled.
4. Write parsing results back to EvidenceStore.
5. Do not make RAGFlow default dependency.

Definition of Done:
- RAGFlow optional path is documented and minimally connected.
```

#### P10-T005：ArchiveBox Adapter

```text
Task ID: P10-T005
Phase: Phase 10 Optional Advanced Engines
Track: Track A - Core Architecture
Title: Implement ArchiveBox Adapter

Implementation Requirements:
1. Configure endpoint or CLI path.
2. Submit URL for full archive.
3. Import ArchiveBox output into Source directory.
4. Preserve local evidence model.

Definition of Done:
- ArchiveBox can be used optionally for full archive.
```

#### P10-T006：Skill Runtime

```text
Task ID: P10-T006
Phase: Phase 10 Optional Advanced Engines
Track: Track A - Core Architecture
Title: Design and implement Skill Runtime minimal version

Implementation Requirements:
1. Define skill manifest.
2. Define skill input/output.
3. Support research workflows.
4. Support citation requirements.
5. Skills must be configurable, not hardcoded.

Definition of Done:
- One sample research skill can run.
```

### 16.4 Pro Ready Conditions

Gate 5 is reached when:

```text
R2R is optional
RAGFlow is optional
ArchiveBox is optional
Plugin failures do not break core app
Advanced research skills are configurable
Private deployment path is documented
Default local lightweight mode still works
```

### 16.5 Codex Constraints

Codex must not:

```text
Make R2R a default dependency
Make RAGFlow a default dependency
Make ArchiveBox a default dependency
Make Docker mandatory
Replace local EvidenceStore as source of truth
Break export/import
```

---

## 17. Frozen Concepts

After Gate 1, the following concepts are frozen and should not be renamed or replaced without an architecture-change issue:

```text
Workspace
Source
Evidence
Chunk
WikiPage
Entity
Relation
Project
SourcePack
ResearchRun
ReviewItem
ReviewQueue
ModelRouter
EvidenceStore
IngestionPipeline
CitationPack
ResearchPlanner
ResearchRunner
ExportService
```

Any change to these concepts requires:

```text
architecture_change issue
docs/DATA_MODEL_SPEC.md update
docs/API_CONTRACTS.md update if relevant
migration plan
rollback plan
human approval
```

---

## 18. Forbidden Shortcuts

The following shortcuts are forbidden in all phases:

```text
Deleting raw evidence and keeping only summary
Using vector index as the only source of truth
Sending user data to cloud models without privacy approval
Logging API keys
Exporting API keys by default
Fabricating citations or evidence IDs
Bypassing ModelRouter
Bypassing ReviewQueue by default
Making heavy services mandatory
Introducing Docker as default runtime requirement
Making R2R/RAGFlow/ArchiveBox required for core usage
```

---

## 19. PR Review Gates

Every PR must be reviewed against this checklist:

```text
Does it match the task scope?
Does it modify only allowed files?
Does it introduce unnecessary dependencies?
Does it preserve local-first behavior?
Does it preserve raw evidence?
Does it route model calls through ModelRouter?
Does it avoid logging API keys?
Does it preserve export/migration ability?
Does it include tests?
Does it update docs when architecture changes?
Does it provide rollback instructions?
Does it pass typecheck/test/lint/build where available?
```

A PR must not be merged if:

```text
It breaks existing workspace data
It loses raw evidence
It sends data to cloud without privacy control
It makes optional engines mandatory
It bypasses citation validation
It changes frozen concepts without approval
```

---

## 20. Rollback Policy

Every Codex task must include a rollback plan.

### 20.1 Simple Rollback

For isolated code changes:

```text
Revert the PR commit.
Remove added files.
Run tests.
```

### 20.2 Data Model Rollback

For schema changes:

```text
Provide down migration or documented manual rollback.
Ensure existing workspace backups are not overwritten.
Do not auto-delete user data.
```

### 20.3 Feature Flag Rollback

For risky features:

```text
Add feature flag.
Default off.
Allow disabling from config.
```

### 20.4 Plugin Rollback

For optional engines:

```text
Disable plugin.
Keep local EvidenceStore unchanged.
Remove external sync state only if user confirms.
```

---

## 21. Release Definitions

### 21.1 Prototype

Covered by Phase 0-3.

Required:

```text
Repository ready
Architecture ready
Workspace can be created
Metadata DB works
Shared types exist
```

### 21.2 Alpha

Covered by Phase 4-6.

Required:

```text
URL import
File import
EvidenceStore
readable.md
summary.md
Review Queue
Wiki ingest
Citation-grounded QA
```

### 21.3 MVP

Covered by Phase 7-8.

Required:

```text
Project
SourcePack
Research workspace
Research report
Wiki write-back
Export
Import
Rebuild index
Privacy mode
API key safety
```

### 21.4 Beta

Covered by Phase 9.

Required:

```text
Browser extension enhanced
RSS or message connector
Video or OCR path
Hybrid search
Basic graph
Logs
Feedback
Installers testable
```

### 21.5 Pro

Covered by Phase 10.

Required:

```text
R2R optional adapter
RAGFlow optional adapter
ArchiveBox optional adapter
Skill Runtime
Private deployment documentation
```

---

## 22. Human Review Checkpoints

### 22.1 After Phase 1

Human must decide:

```text
Continue with LLM Wiki?
Partially extract modules?
Start fresh with only reference code?
```

### 22.2 After Phase 2

Human must approve:

```text
REFACTOR_PLAN.md
MODULE_BOUNDARIES.md
DATA_MODEL_SPEC.md
API_CONTRACTS.md
TEST_STRATEGY.md
```

### 22.3 After Phase 4

Human must check:

```text
Evidence chain is complete enough
Raw data is never lost
Ingestion failure behavior is safe
```

### 22.4 After Phase 6

Human must check:

```text
Citations are accurate
No-evidence behavior is safe
QA is not hallucinating sources
```

### 22.5 After Phase 8

Human must decide:

```text
Is this MVP?
Can users trust export/import?
Is privacy mode good enough?
Can external users test it?
```

---

## 23. Codex Execution Order

Codex should follow this order:

```text
1. Verify documents
2. Audit repository
3. Audit build
4. Audit data model
5. Audit model calls
6. Audit frontend/backend boundaries
7. Generate refactor plan
8. Define module boundaries
9. Define data model spec
10. Define API contracts
11. Define test strategy
12. Implement shared types
13. Implement WorkspaceManager
14. Implement config system
15. Implement SQLite metadata
16. Implement SourceRepository
17. Implement EvidenceStore
18. Implement URL import
19. Implement readable.md generation
20. Implement summary.md generation
21. Implement ReviewQueue
22. Implement Wiki ingest
23. Implement Chunk/Evidence/Search
24. Implement QA Pipeline
25. Implement SourcePack
26. Implement Research workflow
27. Implement Export/Import
28. Implement privacy and safety
29. Implement beta enhancements
30. Implement optional advanced engines
```

Codex should not jump ahead unless human explicitly overrides.

---

## 24. Architecture Change Policy

Any architecture-changing task must create or update an architecture issue and include:

```text
Problem
Proposed change
Affected modules
Affected data models
Migration plan
Compatibility impact
Test plan
Rollback plan
Docs to update
```

Architecture-changing tasks include:

```text
Changing workspace directory structure
Changing core data models
Changing storage backend
Changing model provider abstraction
Changing citation format
Changing export format
Making optional engine required
Adding new background service
Introducing heavy dependency
```

---

## 25. MVP Scope Freeze

Before Gate 3, the following are out of scope:

```text
Full WeChat personal account integration
Full mobile app
Full GraphRAG
Mandatory R2R
Mandatory RAGFlow
Mandatory ArchiveBox
Multi-user collaboration
Enterprise permissions
Plugin marketplace
Notion-level database/canvas
Audio podcast generation
Video overview generation
```

If any of these are proposed before Gate 3, Codex should mark them as deferred and avoid implementation.

---

## 26. Final Operating Principle

This project must be developed as a durable personal knowledge system, not as a quick chatbot.

The correct priority order is:

```text
Data safety
→ Evidence preservation
→ Local workspace
→ Reviewability
→ Citation-grounded answers
→ Research workflow
→ Export/migration
→ Enhanced retrieval
→ Optional advanced engines
```

Codex should always optimize for:

```text
small PRs
clear boundaries
testable changes
recoverable failures
no raw data loss
no hidden cloud dependency
no fabricated citations
no forced heavy infrastructure
```
