# 基于 Codex 的全阶段产品开发流程设计

**文档路径**：`docs/CODEX_PLAN.md`  
**文档版本**：v1.0  
**项目名称**：本地优先个人 AI 知识库  
**主二开底座**：LLM Wiki  
**开发方式**：以 Codex 为核心编码执行工具，人工负责产品决策、架构把关、验收与发布  
**目标平台**：Windows、macOS，后续支持 Linux、移动端辅助入口  

---

## 1. 总体开发策略

本项目不适合用“让 Codex 一次性开发完整产品”的方式推进。正确方式是将整个产品拆成一组可验证、可回滚、可并行的工程阶段。

核心策略：

```text
产品文档
→ 技术架构
→ 仓库初始化
→ 底座审计
→ 最小闭环
→ 模块增强
→ 高级插件
→ 测试验收
→ Beta 发布
```

Codex 在本项目中的角色：

1. 代码审计助手：阅读 LLM Wiki 和参考项目代码，输出架构分析。
2. 架构落地助手：根据技术文档创建模块骨架、接口、数据结构。
3. 编码执行助手：完成具体功能任务。
4. 测试补全助手：为每个模块补测试。
5. 重构助手：拆模块、统一类型、清理重复逻辑。
6. PR 生成助手：每个任务独立分支、独立提交、独立 PR。
7. 文档维护助手：同步更新 README、AGENTS.md、开发文档、API 文档。

人工在本项目中的角色：

1. 决定产品范围。
2. 评审技术方案。
3. 评审 PR。
4. 验收用户体验。
5. 处理模型、隐私、合规和商业策略。
6. 控制节奏，避免项目失控。

---

## 2. Codex 工作原则

### 2.1 每次只交付一个明确任务

不要让 Codex 一次性做“开发整个 Inbox”或“实现完整 RAG”。应拆成小任务，例如：

```text
任务 A：创建 Source 数据模型和 SQLite 表
任务 B：实现 URL 导入 API
任务 C：实现网页正文抽取
任务 D：将抽取结果写入 Evidence Store
任务 E：为 URL 导入链路补测试
```

每个 Codex 任务应满足：

1. 输入清晰。
2. 影响范围明确。
3. 验收标准明确。
4. 可运行测试。
5. 可单独回滚。
6. 最好不超过 1-2 个模块。

### 2.2 先让 Codex 读，再让 Codex 改

对于复杂任务，先发“分析任务”，再发“实现任务”。

错误方式：

```text
请你实现完整的 Evidence Store。
```

正确方式：

```text
第一步：请阅读当前 repo 中与 Source、Wiki、文件存储相关的代码，输出你认为 Evidence Store 应该接入的位置，不要改代码。

第二步：根据上一步结论，实现 Evidence Store 的最小版本。
```

### 2.3 每个阶段设置冻结点

每完成一个阶段，都应打 tag 或创建 release 分支。

```text
v0.1-architecture
v0.2-mvp-ingestion
v0.3-mvp-qa
v0.4-research-workspace
v0.5-beta
```

### 2.4 Codex 任务必须包含验收命令

每个任务 prompt 中都要告诉 Codex：

```text
完成后请运行：
- npm test
- npm run lint
- npm run typecheck
- npm run build

如果这些命令不存在，请先说明，不要自行臆造。
```

### 2.5 用 AGENTS.md 固化规范

在仓库根目录和关键目录放置 AGENTS.md，告诉 Codex：

1. 项目目标。
2. 技术栈。
3. 代码风格。
4. 不允许做的事。
5. 测试命令。
6. 目录职责。
7. 数据隐私要求。
8. PR 输出格式。

---

## 3. 仓库准备阶段

### 3.1 阶段目标

建立一个适合 Codex 长期协作的工程环境。

### 3.2 主要任务

1. Fork LLM Wiki 或新建仓库并引入 LLM Wiki 作为上游参考。
2. 创建 develop 分支。
3. 配置分支策略。
4. 配置 CI。
5. 创建根目录 AGENTS.md。
6. 创建 docs 目录。
7. 放入 PRD、TECH_ARCHITECTURE、CODEX_PLAN。
8. 初始化 issue 模板和 PR 模板。
9. 设置开发规范。

### 3.3 推荐分支策略

```text
main：稳定版本
develop：集成开发分支
feature/*：功能分支
fix/*：修复分支
refactor/*：重构分支
codex/*：Codex 任务分支
```

### 3.4 推荐仓库目录

```text
repo/
  docs/
    PRD.md
    TECH_ARCHITECTURE.md
    CODEX_PLAN.md
    AUDIT_LLM_WIKI.md
    REFACTOR_PLAN.md
  apps/
    desktop/
    browser-extension/
  core/
    workspace/
    ingestion/
    evidence/
    wiki/
    retrieval/
    research/
    model-router/
    observability/
  connectors/
  adapters/
  packages/
  AGENTS.md
```

### 3.5 第一条 Codex 任务

```text
你现在是本项目的资深软件架构师。

请阅读当前仓库结构、README、package 配置、已有代码，以及 docs/PRD.md、docs/TECH_ARCHITECTURE.md、docs/CODEX_PLAN.md、AGENTS.md。

本次任务只做分析，不要修改任何业务代码。

请输出 docs/AUDIT_LLM_WIKI.md，内容包括：

1. 当前项目技术栈判断。
2. 当前可用的安装、构建、测试、lint、typecheck 命令。
3. 主要目录职责。
4. 前端入口在哪里。
5. 后端/本地服务入口在哪里。
6. 当前数据存储方式。
7. 当前 Wiki 生成逻辑在哪里。
8. 当前 Review / Deep Research / Web Clipper / Model Call 相关逻辑在哪里。
9. 哪些模块可以复用。
10. 哪些模块需要重构。
11. 哪些地方适合作为 Workspace、Source、Evidence Store、Model Router、Review Console、QA Pipeline 的接入点。
12. 第一阶段最小改造路径建议。
13. 主要技术风险。

完成后不要创建功能代码，只提交审计文档。
```

### 3.6 阶段验收标准

1. Codex 能成功读取仓库。
2. 本地或云端环境能安装依赖。
3. 构建命令明确。
4. 测试命令明确。
5. AGENTS.md 已存在。
6. docs 中有 PRD、技术架构、开发流程。
7. Codex 已生成第一份审计文档。

---

## 4. 阶段 0：底座审计与可二开性评估

### 4.1 阶段目标

确认 LLM Wiki 是否适合作为主底座，并识别需要复用、重构或替换的模块。

### 4.2 Codex 任务包

#### 0.1 审计项目结构

```text
请审计当前 LLM Wiki 代码结构，不要修改代码。

重点分析：
1. 前端入口。
2. 后端入口。
3. 本地文件存储位置。
4. Wiki 生成逻辑。
5. Review 逻辑。
6. Deep Research 逻辑。
7. 模型调用逻辑。
8. 浏览器插件逻辑。
9. 数据库或索引使用情况。

输出 docs/AUDIT_LLM_WIKI.md。
```

#### 0.2 审计构建与测试

```text
请运行当前项目的安装、构建、测试和 lint 命令。

如果失败，请记录失败原因，不要大规模修改。

输出 docs/BUILD_AUDIT.md，包含：
1. 当前可用命令。
2. 失败命令。
3. 失败原因。
4. 修复建议。
```

#### 0.3 审计数据模型

```text
请阅读当前项目中 Source、Wiki、Review、Graph、Research 相关数据结构。

输出 docs/DATA_MODEL_AUDIT.md，说明：
1. 已有数据模型。
2. 与我们目标数据模型的差距。
3. 哪些模型可以复用。
4. 哪些模型需要新增。
5. 是否存在迁移风险。
```

#### 0.4 审计模型调用

```text
请审计当前项目的模型调用方式，不要修改代码。

输出 docs/MODEL_CALL_AUDIT.md，说明：
1. 支持哪些模型 Provider。
2. API Key 如何保存。
3. Prompt 在哪里定义。
4. 是否支持本地模型。
5. 如何改造成 Model Router。
```

#### 0.5 生成重构计划

```text
请根据 docs/AUDIT_LLM_WIKI.md、docs/BUILD_AUDIT.md、docs/DATA_MODEL_AUDIT.md、docs/MODEL_CALL_AUDIT.md、docs/PRD.md、docs/TECH_ARCHITECTURE.md，生成 docs/REFACTOR_PLAN.md。

本次任务不要修改业务代码。

请输出：
1. 是否建议继续基于当前 LLM Wiki 深度二开。
2. 第一阶段需要新增的核心模块。
3. 第一阶段不应该改动的模块。
4. 推荐目录结构。
5. 推荐数据模型落地方式。
6. Workspace Manager、Source、Evidence Store、Model Router、Review Console 的接入顺序。
7. 每个模块的最小实现范围。
8. 预计会影响的文件和目录。
9. 风险和回滚策略。
```

### 4.3 阶段产出

```text
docs/AUDIT_LLM_WIKI.md
docs/BUILD_AUDIT.md
docs/DATA_MODEL_AUDIT.md
docs/MODEL_CALL_AUDIT.md
docs/REFACTOR_PLAN.md
```

### 4.4 阶段验收标准

1. 明确能否继续基于 LLM Wiki 二开。
2. 明确构建和测试路径。
3. 明确核心接入点。
4. 明确第一阶段最小改造范围。
5. 人工评审 REFACTOR_PLAN 后再进入编码。

---

## 5. 阶段 1：工程基础与统一数据模型

### 5.1 阶段目标

建立本项目自己的核心抽象：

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
- Job

这一阶段不要急着做 UI。先把数据结构和本地工作区打稳。

### 5.2 Codex 任务包

#### 1.1 创建核心类型定义

```text
请根据 docs/TECH_ARCHITECTURE.md 中的数据模型，创建 core/shared-types 或等价目录。

实现以下 TypeScript 类型：
- Source
- Evidence
- Chunk
- WikiPage
- Entity
- Relation
- Project
- SourcePack
- ResearchRun
- Job

要求：
1. 不破坏现有代码。
2. 导出统一 index.ts。
3. 为每个类型写基础注释。
4. 补充最小单元测试或类型测试。
5. 不要实现业务逻辑。
```

#### 1.2 创建 Workspace Manager

```text
请实现 Workspace Manager 最小版本。

功能：
1. 创建本地知识库目录。
2. 打开已有知识库目录。
3. 初始化 manifest.json。
4. 初始化 config、raw、wiki、index、db、review、logs 目录。
5. 提供 getCurrentWorkspace 方法。
6. 补测试。

要求：
1. 遵守本地优先原则。
2. 不引入重型依赖。
3. 不修改无关模块。
```

#### 1.3 创建 SQLite 元数据层

```text
请实现 SQLite metadata store 最小版本。

表包括：
- sources
- evidences
- chunks
- wiki_pages
- entities
- relations
- jobs

要求：
1. 使用 migration 文件。
2. 提供 initDatabase 方法。
3. 提供基础 repository 方法。
4. 补测试。
5. 不引入 Postgres、Redis、Qdrant、Neo4j 等服务。
```

#### 1.4 创建本地配置系统

```text
请实现本地配置系统。

配置文件包括：
- workspace.json
- models.json
- connectors.json
- privacy.json
- plugins.json

要求：
1. 支持读取、写入、默认值。
2. API Key 不要明文写入普通配置文件，先预留 secure storage 接口。
3. 补测试。
```

### 5.3 阶段产出

```text
core/shared-types
core/workspace
core/storage
core/config
数据库 migration
基础测试
```

### 5.4 阶段验收标准

1. 可以创建本地知识库目录。
2. 可以初始化 SQLite。
3. 类型定义统一。
4. 现有项目构建不被破坏。
5. 测试通过。

---

## 6. 阶段 2：Source 与 Evidence Store 最小闭环

### 6.1 阶段目标

实现 URL / 文件导入后，系统可以保存原始证据链，并生成 Source 记录。

### 6.2 Codex 任务包

#### 2.1 实现 Source Repository

```text
请实现 SourceRepository。

功能：
1. createSource
2. getSourceById
3. listSources
4. updateSourceStatus
5. deleteSource
6. findDuplicateByHash

要求：
1. 使用 SQLite metadata store。
2. 同时维护 source.json 文件。
3. 补测试。
```

#### 2.2 实现 Evidence Store 文件结构

```text
请实现 EvidenceStore。

功能：
1. 为 source_id 创建 raw/sources/{source_id}/ 目录。
2. 写入 source.json。
3. 写入 original.html。
4. 写入 readable.md。
5. 写入 summary.md。
6. 写入 ingest.log。
7. 提供 read 方法。
8. 补测试。
```

#### 2.3 实现 URL 导入草案

```text
请实现 importUrl 最小版本。

输入：URL。

输出：Source。

流程：
1. 创建 SourceDraft。
2. 抓取网页 HTML。
3. 保存 original.html。
4. 抽取 title。
5. 创建 Source 记录。
6. 写入 ingest.log。

暂不要求摘要和截图。
```

#### 2.4 实现文件导入草案

```text
请实现 importFile 最小版本。

支持：
- .md
- .txt
- .pdf

流程：
1. 复制原始文件到 raw/sources/{source_id}/。
2. 对 md/txt 生成 readable.md。
3. PDF 暂时只保存原始文件和 source.json，可预留 parser。
4. 创建 Source 记录。
5. 补测试。
```

### 6.3 阶段验收标准

1. 输入 URL 能创建 Source。
2. 原始 HTML 能保存。
3. 输入本地文件能创建 Source。
4. raw/sources/{source_id} 结构正确。
5. 可在 UI 或测试中列出 Source。

---

## 7. 阶段 3：网页解析、全文版与摘要版

### 7.1 阶段目标

实现网页从原始 HTML 到 readable.md、summary.md 的完整处理。

### 7.2 Codex 任务包

#### 3.1 接入 Readability 与 Turndown

```text
请实现 WebContentExtractor。

输入：HTML 和 URL。

输出：
- title
- byline
- siteName
- readableHtml
- readableMarkdown
- excerpt

要求：
1. 使用 Readability.js 或当前项目已有等价能力。
2. 使用 Turndown 转 Markdown。
3. 保留链接。
4. 补测试样例。
```

#### 3.2 生成 readable.md

```text
请将 WebContentExtractor 接入 importUrl pipeline。

要求：
1. 抓取 HTML 后生成 readable.md。
2. 如果正文抽取失败，保存 fallback.md。
3. ingest.log 记录抽取状态。
4. 更新 Source metadata。
```

#### 3.3 实现 Summary Generator

```text
请实现 SummaryGenerator。

输入：readable.md 内容。

输出 summary.md，包含：
- 一句话摘要
- 核心观点
- 关键词
- 建议标签
- 涉及实体
- 需要人工确认的问题

要求：
1. 通过 Model Router 调用模型。
2. 暂时可使用 mock provider 以便测试。
3. 补测试。
```

#### 3.4 生成摘要版文件

```text
请将 SummaryGenerator 接入 URL 和文件导入流程。

要求：
1. 生成 summary.md。
2. 写入 source metadata。
3. 失败时不影响 source 创建。
4. 失败记录到 ingest.log。
```

### 7.3 阶段验收标准

1. URL 导入后有 original.html、readable.md、summary.md。
2. 摘要失败不导致导入失败。
3. 解析日志清晰。
4. 单元测试覆盖 extractor 和 summary generator。

---

## 8. 阶段 4：Model Router

### 8.1 阶段目标

建立统一模型调用层，支持云 API 和本地模型。

所有模型调用必须通过 Model Router，不允许业务模块直接调用模型供应商 API。

### 8.2 Codex 任务包

#### 4.1 定义 Model Provider 接口

```text
请实现 ModelProvider 接口和 ModelRouter。

支持任务类型：
- summary
- qa
- research
- embedding
- vision
- transcription

要求：
1. 支持按任务选择模型。
2. 支持 fallback。
3. 支持 mock provider。
4. 补测试。
```

#### 4.2 OpenAI-compatible Adapter

```text
请实现 OpenAI-compatible Provider。

要求：
1. 支持 baseUrl、apiKey、model。
2. 支持 chat completion。
3. API Key 通过 secure config 接口读取。
4. 不在日志中输出 API Key。
5. 补测试，可使用 mock HTTP。
```

#### 4.3 Ollama Adapter

```text
请实现 Ollama Provider。

要求：
1. 支持本地 Ollama baseUrl。
2. 支持 list models。
3. 支持 chat。
4. 支持连接测试。
5. 补测试。
```

#### 4.4 模型设置 UI

```text
请实现模型设置页面。

功能：
1. 添加 OpenAI-compatible provider。
2. 添加 Ollama provider。
3. 测试连接。
4. 为 summary、qa、research 任务选择模型。
5. 保存配置。
```

### 8.3 阶段验收标准

1. 用户可配置云模型。
2. 用户可配置 Ollama。
3. Summary Generator 通过 Model Router 工作。
4. API Key 不进入普通日志。
5. 模型连接失败有明确提示。

---

## 9. 阶段 5：Review Queue 与人工校对台

### 9.1 阶段目标

资料解析后先进入待校对状态，用户确认后才正式入库。

### 9.2 Codex 任务包

#### 5.1 实现 Review 数据模型

```text
请实现 ReviewRepository 和 Review 数据模型。

字段包括：
- review_id
- source_id
- status
- checks
- created_at
- updated_at

要求：
1. Source 导入后自动创建 Review。
2. 支持 approve、reject、request_regeneration。
3. 补测试。
```

#### 5.2 实现 Review Console UI

```text
请实现基础校对台页面。

功能：
1. 左侧显示原始内容 / readable.md。
2. 右侧显示 summary.md。
3. 可编辑标题、摘要、标签。
4. 可批准入库。
5. 可拒绝。
6. 可重新生成摘要。
```

#### 5.3 实现 Review Patch 记录

```text
请为校对修改实现 patch history。

要求：
1. 记录修改前后内容。
2. 记录修改时间。
3. 支持查看修改历史。
4. 预留回滚接口。
```

### 9.3 阶段验收标准

1. 导入资料默认进入 Review Queue。
2. 用户可编辑摘要和标签。
3. 用户批准后资料状态变为 approved。
4. 修改有记录。
5. 未批准资料默认不参与正式问答，除非用户显式勾选。

---

## 10. 阶段 6：Wiki 化入库

### 10.1 阶段目标

将批准后的 Source 转化为 Wiki 页面，并建立引用关系。

### 10.2 Codex 任务包

#### 6.1 实现 WikiPage Repository

```text
请实现 WikiPageRepository。

功能：
1. createWikiPage
2. getWikiPage
3. listWikiPages
4. updateWikiPage
5. deleteWikiPage
6. backlinks 预留

要求：
1. 页面以 Markdown 文件保存。
2. metadata 同步到 SQLite。
3. 补测试。
```

#### 6.2 Source Summary Page 生成

```text
请实现 SourceToWikiIngestor。

输入：approved Source。

输出：wiki/pages/{source_title}.md。

页面包含：
- YAML frontmatter
- 来源信息
- 摘要
- 核心观点
- 引用到 source_id
- 相关标签
```

#### 6.3 Wiki 页面 UI

```text
请实现基础 Wiki 页面列表和详情页。

功能：
1. 显示所有 Wiki 页面。
2. 打开 Markdown 页面。
3. 编辑并保存。
4. 显示 linked sources。
```

### 10.3 阶段验收标准

1. Approved Source 可生成 Wiki 页面。
2. Wiki 页面可以编辑。
3. Wiki 页面保留来源引用。
4. Markdown 文件可在应用外打开。

---

## 11. 阶段 7：基础检索与引用式问答

### 11.1 阶段目标

实现基于已入库资料的搜索和带引用问答。

### 11.2 Codex 任务包

#### 7.1 实现 Chunker

```text
请实现 Markdown Chunker。

输入：readable.md。

输出：chunks.jsonl 和 chunks 表记录。

要求：
1. 按标题和段落切分。
2. 保留 source_id、section_title、offset。
3. 支持配置 chunk size。
4. 补测试。
```

#### 7.2 实现基础全文检索

```text
请实现本地全文检索。

优先使用 SQLite FTS5 或项目当前可用方案。

功能：
1. indexChunk
2. search(query, filters)
3. rebuildIndex
4. deleteSourceIndex
```

#### 7.3 实现 Evidence 生成

```text
请在 chunk 生成时同步创建 Evidence。

要求：
1. 每个 chunk 至少对应一个 text evidence。
2. 保存 location 信息。
3. 支持 human_verified 字段。
4. 写入 evidences 表。
```

#### 7.4 实现 QA Pipeline

```text
请实现基础 QA Pipeline。

流程：
1. 接收用户问题。
2. 检索相关 evidence。
3. 构造 Citation Pack。
4. 调用 Model Router。
5. 要求模型基于 evidence 回答。
6. 返回 answer + citations。
```

#### 7.5 实现 QA UI

```text
请实现问答页面。

功能：
1. 输入问题。
2. 选择范围：全局 / 项目 / Source Pack。
3. 显示答案。
4. 显示引用证据。
5. 点击引用打开原文。
```

### 11.3 阶段验收标准

1. 用户可以问答。
2. 答案显示引用。
3. 引用能跳转到 Source 原文或 readable.md 段落。
4. 无检索结果时明确提示找不到依据。
5. 现有测试通过。

---

## 12. 阶段 8：项目空间与 Source Pack

### 12.1 阶段目标

支持按项目组织资料，并选择资料包进行研究和问答。

### 12.2 Codex 任务包

#### 8.1 实现 Project 模型

```text
请实现 ProjectRepository。

功能：
1. createProject
2. listProjects
3. addSourceToProject
4. removeSourceFromProject
5. listProjectSources
6. deleteProject
```

#### 8.2 实现 Source Pack 模型

```text
请实现 SourcePackRepository。

功能：
1. createSourcePack
2. addSources
3. removeSources
4. listSourcePacks
5. getSourcePackScope
```

#### 8.3 实现项目 UI

```text
请实现项目页面。

功能：
1. 创建项目。
2. 添加资料。
3. 查看项目资料。
4. 创建 Source Pack。
5. 在项目范围内问答。
```

### 12.3 阶段验收标准

1. 用户可创建项目。
2. 用户可把 Source 加入项目。
3. 用户可创建 Source Pack。
4. QA 可限制在 Source Pack 范围内。

---

## 13. 阶段 9：基础研究工作台

### 13.1 阶段目标

实现 NotebookLM 式的研究包工作流和初步 Deep Research。

### 13.2 Codex 任务包

#### 9.1 Research Plan Generator

```text
请实现 ResearchPlanner。

输入：研究目标 + Source Pack。

输出：研究计划，包含：
- 子问题
- 需要检索的主题
- 预期产物
- 潜在缺口

要求：通过 Model Router 调用 research 模型。
```

#### 9.2 Research Runner

```text
请实现基础 ResearchRunner。

流程：
1. 根据研究计划逐个子问题检索 evidence。
2. 为每个子问题生成中间笔记。
3. 汇总生成报告。
4. 保存 ResearchRun。
5. 保存 citations。
```

#### 9.3 Research Workspace UI

```text
请实现研究工作台页面。

功能：
1. 输入研究目标。
2. 选择 Source Pack。
3. 生成研究计划。
4. 用户确认计划。
5. 执行研究。
6. 查看中间笔记和引用。
7. 生成报告。
```

#### 9.4 研究产物回写 Wiki

```text
请实现 Research Write-back。

功能：
1. 将研究报告保存为 wiki/research/{id}.md。
2. 创建 WikiPage 记录。
3. 保留 citations。
4. 链接到 Project。
```

### 13.3 阶段验收标准

1. 用户可基于 Source Pack 生成研究计划。
2. 用户可执行研究。
3. 研究报告有引用。
4. 研究报告可回写 Wiki。
5. 研究过程可查看。

---

## 14. 阶段 10：导出、备份与迁移

### 14.1 阶段目标

实现本地知识库的可迁移能力。

### 14.2 Codex 任务包

#### 10.1 完整导出

```text
请实现 ExportService。

功能：
1. 导出 manifest.json。
2. 导出 raw。
3. 导出 wiki。
4. 导出 projects。
5. 导出 chunks.jsonl。
6. 导出 citations.jsonl。
7. 导出 metadata dump。
8. 生成 rebuild_index.md。
```

#### 10.2 项目导出

```text
请实现 Project Export。

功能：
1. 导出指定项目资料。
2. 导出项目 Wiki。
3. 导出项目研究报告。
4. 保留引用证据。
```

#### 10.3 导入与重建索引

```text
请实现 ImportService 最小版本。

功能：
1. 读取 export manifest。
2. 拷贝 raw 和 wiki。
3. 重建 SQLite metadata。
4. 重建全文索引。
```

### 14.3 阶段验收标准

1. 完整知识库可导出 zip。
2. 导出后可在新 workspace 导入。
3. 导入后基础搜索可用。
4. Markdown 和原始文件可直接查看。

---

## 15. 阶段 11：采集增强

### 15.1 阶段目标

补齐 Karakeep 式的低摩擦采集能力。

### 15.2 Codex 任务包

#### 11.1 浏览器插件增强

```text
请增强浏览器插件。

功能：
1. 保存当前页面。
2. 保存选中文本。
3. 保存页面中的图片。
4. 本地 Readability 抽取。
5. 发送到本地 App。
6. 显示保存状态。
```

#### 11.2 RSS Connector

```text
请实现 RSS Connector。

功能：
1. 添加 RSS feed。
2. 定期拉取新条目。
3. 新条目进入 Inbox。
4. 支持去重。
```

#### 11.3 Email Forward Connector

```text
请设计并实现 Email Forward Connector 的最小版本。

如果本地实现复杂，请先实现 webhook/API 入口，并输出后续接入邮件服务的设计。
```

#### 11.4 Telegram Connector

```text
请实现 Telegram Bot Connector 最小版本。

功能：
1. 接收用户转发的 URL 或文本。
2. 标准化为 SourceDraft。
3. 写入 Ingestion Queue。
4. 配置 bot token。
```

### 15.3 阶段验收标准

1. 浏览器插件体验顺畅。
2. RSS 可自动入 Inbox。
3. Telegram 或 Email 至少一个聊天/消息入口可用。
4. 所有入口统一进入 Source pipeline。

---

## 16. 阶段 12：视频、OCR 与多模态

### 16.1 阶段目标

支持视频链接、音频、图片、扫描件等多模态资料。

### 16.2 Codex 任务包

#### 12.1 Video Processor

```text
请实现 VideoProcessor 最小版本。

输入：视频 URL。

流程：
1. 使用 yt-dlp 获取 metadata。
2. 抓取字幕，如果有。
3. 保存 cover。
4. 生成 transcript.md。
5. 生成 summary.md。
6. 创建 Source。
```

#### 12.2 Whisper Adapter

```text
请实现 TranscriptionProvider 接口，并接入 faster-whisper 或预留本地 whisper 命令。

要求：
1. 输入音频文件。
2. 输出 transcript segments。
3. 支持时间戳。
4. 失败不影响原始资料保存。
```

#### 12.3 OCR Processor

```text
请实现 OCR Processor 最小版本。

支持图片输入，输出 OCR 文本。

优先设计接口和 mock，具体 OCR 引擎可后续替换。
```

#### 12.4 Image Description

```text
请实现 ImageDescriptionGenerator。

输入：图片路径。

输出：images.json，包括图片说明、可能文字、来源位置。

通过 Model Router 调用 vision 模型。
```

### 16.3 阶段验收标准

1. 视频 URL 至少能保存 metadata 和字幕。
2. 有字幕视频可问答并引用时间点。
3. 图片资料可生成描述。
4. 多模态结果进入 Evidence Store。

---

## 17. 阶段 13：混合检索、重排与图谱

### 17.1 阶段目标

从基础全文检索升级到高质量 RAG。

### 17.2 Codex 任务包

#### 13.1 向量索引

```text
请实现 VectorIndex 接口。

功能：
1. indexChunkEmbedding
2. searchSimilar
3. deleteSourceEmbeddings
4. rebuildVectorIndex

先使用轻量本地向量库或 mock 实现，保留可替换接口。
```

#### 13.2 Embedding Adapter

```text
请为 Model Router 增加 embedding 任务。

支持：
1. OpenAI-compatible embedding。
2. 本地 embedding provider 预留。
```

#### 13.3 Hybrid Search

```text
请实现 HybridSearchService。

流程：
1. BM25/FTS 检索。
2. Vector 检索。
3. 合并候选。
4. 根据权重排序。
5. 支持 metadata filter。
```

#### 13.4 Reranker

```text
请实现 Reranker 接口。

先支持 mock reranker 和模型 reranker 预留。

将 rerank 接入 QA Pipeline。
```

#### 13.5 Entity Extraction

```text
请实现 EntityExtractor。

输入：Source summary 或 chunks。

输出：entities 和 relations。

要求：
1. 使用模型抽取。
2. 保存 confidence。
3. 默认 human_verified=false。
4. 进入 Review Console 专家模式。
```

#### 13.6 Graph View

```text
请实现基础图谱视图。

功能：
1. 展示实体节点。
2. 展示关系边。
3. 点击节点查看相关资料。
4. 支持按项目过滤。
```

### 17.3 阶段验收标准

1. QA Pipeline 可使用 hybrid search。
2. 检索结果质量可通过日志查看。
3. 实体和关系能保存。
4. 图谱视图可用。

---

## 18. 阶段 14：高级引擎插件

### 18.1 阶段目标

将 R2R、RAGFlow、ArchiveBox 作为高级能力接入，而不是默认依赖。

### 18.2 Codex 任务包

#### 14.1 Engine Adapter 抽象

```text
请实现 EngineAdapter 接口。

能力包括：
- status
- ingest
- search
- ask
- buildGraph

并提供 Plugin Registry。
```

#### 14.2 R2R Adapter

```text
请实现 R2R Adapter 最小版本。

功能：
1. 配置 R2R base URL。
2. 检查连接状态。
3. 将 Source/Chunks 同步到 R2R。
4. 使用 R2R search 返回结果。
5. 不影响默认检索。
```

#### 14.3 RAGFlow Adapter

```text
请实现 RAGFlow Adapter 设计和最小连接测试。

功能：
1. 配置 RAGFlow endpoint。
2. 检查连接。
3. 预留复杂文档解析接口。
4. 输出 docs/RAGFLOW_ADAPTER_DESIGN.md。
```

#### 14.4 ArchiveBox Adapter

```text
请实现 ArchiveBox Adapter 设计和最小连接测试。

功能：
1. 配置 ArchiveBox endpoint 或 CLI 路径。
2. 提交 URL 归档。
3. 将输出文件路径回写 Source。
4. 输出 docs/ARCHIVEBOX_ADAPTER_DESIGN.md。
```

### 18.3 阶段验收标准

1. 未启用插件时核心功能不受影响。
2. 插件状态可见。
3. R2R 可作为可选检索引擎。
4. RAGFlow/ArchiveBox 有清晰接入路径。

---

## 19. 阶段 15：可观测性、评测与质量控制

### 19.1 阶段目标

让系统质量可度量、可回归、可优化。

### 19.2 Codex 任务包

#### 15.1 Query Log

```text
请实现 QueryLogService。

记录：
- query
- scope
- retrieved chunks
- reranked chunks
- used evidences
- model
- latency
- token usage
```

#### 15.2 Ingestion Log 面板

```text
请实现 Ingestion Logs UI。

用户可以查看每个 Source 的抓取、解析、摘要、索引日志。
```

#### 15.3 Feedback

```text
请实现问答反馈功能。

用户可以标记：
- 有用
- 没有帮助
- 引用错误
- 答案不准确

并保存到 feedback store。
```

#### 15.4 Eval Cases

```text
请实现 Eval Case 保存功能。

用户可将一次高价值问答保存为评测样例，后续用于回归测试。
```

### 19.3 阶段验收标准

1. 每次问答有日志。
2. 每条引用可追踪。
3. 用户可反馈答案质量。
4. 可保存 eval case。

---

## 20. 阶段 16：安全、隐私与发布准备

### 20.1 阶段目标

达到公开测试版发布要求。

### 20.2 Codex 任务包

#### 16.1 API Key 安全

```text
请审计当前 API Key 保存逻辑。

要求：
1. 不明文输出到日志。
2. 不导出到 export.zip。
3. 尽量使用系统安全存储。
4. 输出 docs/SECURITY_REVIEW.md。
```

#### 16.2 隐私模式

```text
请实现 privacy mode。

模式：
- local_only
- allow_cloud
- ask_every_time

要求：
1. 云模型调用前检查项目隐私设置。
2. local_only 下禁止发送资料到云模型。
3. UI 有明确提示。
```

#### 16.3 安装包与自动更新

```text
请检查桌面 App 打包流程。

输出 docs/RELEASE_BUILD.md。

包含：
1. Windows 打包。
2. macOS 打包。
3. 签名需求。
4. 自动更新方案建议。
```

#### 16.4 Beta Checklist

```text
请生成 docs/BETA_RELEASE_CHECKLIST.md。

包括：
1. 功能验收。
2. 安全验收。
3. 数据迁移验收。
4. 性能验收。
5. 回滚方案。
```

### 20.3 阶段验收标准

1. API Key 安全策略明确。
2. 隐私模式可用。
3. 可构建 Windows/macOS 安装包。
4. Beta checklist 完整。

---

## 21. Codex 任务 Prompt 模板

### 21.1 分析类任务模板

```text
你现在是本项目的资深软件架构师。

请阅读以下相关文件/目录：
- [列出目录]

任务目标：
[描述目标]

要求：
1. 本次不要修改代码。
2. 输出当前实现分析。
3. 输出推荐改造方案。
4. 标出风险。
5. 给出下一步可执行任务列表。
6. 将结果写入 docs/[filename].md。
```

### 21.2 实现类任务模板

```text
你现在是本项目的资深全栈工程师。

请根据 docs/TECH_ARCHITECTURE.md 和当前代码，实现以下功能：

功能目标：
[功能描述]

范围：
只允许修改：
- [目录 A]
- [目录 B]
- [测试目录]

要求：
1. 保持现有架构风格。
2. 不引入重型依赖，除非必要并说明原因。
3. 新增类型需要放入 shared-types。
4. 新增逻辑需要补测试。
5. 不要破坏现有功能。
6. API Key、用户数据、隐私资料不得写入日志。
7. 不要绕过 Model Router。
8. 不要覆盖原始证据文件。

完成后请运行：
- npm run typecheck
- npm test
- npm run lint
- npm run build

如果某些命令不存在，请说明实际可用命令。

最后输出：
1. 修改文件列表。
2. 核心实现说明。
3. 测试结果。
4. 已知风险。
```

### 21.3 修复类任务模板

```text
以下测试/构建失败：
[粘贴错误]

请定位原因并修复。

要求：
1. 优先最小修改。
2. 不要重构无关代码。
3. 修复后运行相关测试。
4. 输出根因、修改内容和验证结果。
```

### 21.4 重构类任务模板

```text
请重构 [模块名]。

目标：
[重构目标]

约束：
1. 不改变对外行为。
2. 保持测试通过。
3. 拆分前先说明计划。
4. 每个新模块职责清晰。
5. 更新相关文档。
```

### 21.5 PR 审查类任务模板

```text
请审查当前分支相对于 develop 的变更。

重点检查：
1. 是否符合 docs/TECH_ARCHITECTURE.md。
2. 是否破坏本地优先原则。
3. 是否泄露 API Key 或用户数据。
4. 是否有缺失测试。
5. 是否有过度工程。
6. 是否有可维护性问题。
7. 是否绕过 Model Router。
8. 是否破坏 Evidence Store 或导出迁移能力。

请输出审查意见，不要修改代码。
```

---

## 22. AGENTS.md 建议内容

根目录 `AGENTS.md` 应描述项目目标、核心原则、开发规则、隐私规则、检索规则和研究工作流规则。

关键原则必须包括：

```text
Local-first by default.
Evidence-first.
File-first.
Human-in-the-loop.
Model-agnostic.
Connector-based ingestion.
Advanced engines are optional.
Never log API keys.
Do not fabricate citations.
If no evidence is found, return uncertainty.
```

建议在关键目录增加子级 AGENTS.md：

```text
core/ingestion/AGENTS.md
core/model-router/AGENTS.md
core/retrieval/AGENTS.md
core/evidence/AGENTS.md
core/research/AGENTS.md
```

示例：`core/model-router/AGENTS.md`

```text
# Model Router Rules

Do not call model providers directly from business modules.
All model calls must go through ModelRouter.
Do not log API keys.
Respect privacy_mode and project sensitivity settings.
```

示例：`core/retrieval/AGENTS.md`

```text
# Retrieval Rules

Q&A must return citations whenever possible.
Do not fabricate evidence IDs.
If no evidence is found, return an uncertainty response.
Retrieval must support scope filters: global, project, source pack, source.
```

---

## 23. 推荐开发排期

### 第 1-2 周：仓库准备与审计

目标：确定 LLM Wiki 二开路径。

产出：

```text
AGENTS.md
AUDIT_LLM_WIKI.md
BUILD_AUDIT.md
DATA_MODEL_AUDIT.md
MODEL_CALL_AUDIT.md
REFACTOR_PLAN.md
CI 基础配置
```

### 第 3-4 周：核心数据模型与 Workspace

产出：

```text
Workspace Manager
SQLite metadata store
shared types
本地配置系统
```

### 第 5-6 周：Source / Evidence / URL 导入

产出：

```text
URL 导入
文件导入
Evidence Store
readable.md
summary.md
```

### 第 7-8 周：Review 与 Wiki 入库

产出：

```text
Review Queue
Review Console
Source to Wiki
Wiki 页面 UI
```

### 第 9-10 周：问答与 Source Pack

产出：

```text
Chunker
FTS Search
Evidence
QA Pipeline
Project
Source Pack
```

### 第 11-12 周：研究工作台与导出

产出：

```text
Research Planner
Research Runner
Research Report
Wiki Write-back
Export / Import
```

### 第 13-16 周：Beta 增强

产出：

```text
浏览器插件增强
RSS
Telegram/Email
视频链接
Hybrid Search
Graph 基础
Observability
Beta Release
```

---

## 24. 人工检查点

### Checkpoint A：是否继续使用 LLM Wiki

在阶段 0 结束后决定：

1. 继续深度 fork LLM Wiki。
2. 保留部分模块，新建主仓库。
3. 放弃 LLM Wiki，转为自研主壳。

### Checkpoint B：默认技术栈确认

在阶段 1 结束后确认：

1. Tauri 还是 Electron。
2. SQLite 方案。
3. 本地向量库方案。
4. 模型路由实现语言。
5. 浏览器插件通信方式。

### Checkpoint C：MVP 范围冻结

在阶段 5 结束后冻结 MVP 范围：

1. URL 导入。
2. 文件导入。
3. 摘要。
4. 校对。
5. Wiki。
6. 问答。
7. 研究包。
8. 导出。

不要在 MVP 中继续加入新连接器。

### Checkpoint D：Beta 发布标准

在阶段 16 前确认：

1. 数据不会丢。
2. 导出可用。
3. API Key 安全。
4. 云模型调用有提示。
5. 用户能完成核心闭环。
6. Windows/macOS 安装路径明确。

---

## 25. Codex 并行开发策略

适合并行的任务线：

```text
A 线：Workspace / Storage / Config
B 线：Ingestion / Evidence / Parser
C 线：Model Router / Summary / QA
D 线：Frontend UI / Review / Wiki
E 线：Research / Source Pack
F 线：Browser Extension / Connectors
G 线：Tests / Docs / CI
```

不适合并行的任务：

```text
核心数据模型未定前，不并行开发多个业务模块。
Model Router 未定前，不并行实现多个模型调用。
Evidence Store 未定前，不开发引用式问答。
Review 流程未定前，不做自动入库优化。
```

推荐并行方式：

1. 每条线一个 Codex 任务。
2. 每个任务创建独立分支。
3. 先合并基础模型，再合并业务功能。
4. 每天人工 review 一轮。
5. 每个阶段结束做集成测试。

---

## 26. 每个 PR 的验收清单

每个 Codex PR 必须检查：

```text
功能是否符合任务描述？
是否超范围修改？
是否新增测试？
是否通过 typecheck/test/lint/build？
是否符合本地优先原则？
是否保存原始证据？
是否绕过 Model Router？
是否泄露 API Key？
是否破坏导出迁移能力？
是否更新文档？
是否引入了不必要的重型依赖？
是否能单独回滚？
```

---

## 27. 最终交付路线图

### 27.1 Alpha 版本

能力：

1. 本地 workspace。
2. URL / 文件导入。
3. 证据保存。
4. 摘要生成。
5. 人工校对。
6. Wiki 入库。
7. 基础问答。

### 27.2 MVP 版本

能力：

1. 浏览器插件。
2. Source Pack。
3. 研究报告。
4. 引用跳转。
5. 导出迁移。
6. 模型设置 UI。

### 27.3 Beta 版本

能力：

1. RSS。
2. 视频链接。
3. OCR / 图片描述。
4. Hybrid Search。
5. 图谱基础。
6. 可观测性。
7. 安全与隐私模式。

### 27.4 Pro 版本

能力：

1. R2R Adapter。
2. RAGFlow Adapter。
3. ArchiveBox Adapter。
4. 高级 Deep Research。
5. Skill 系统。
6. 多连接器。
7. 私有化部署。

---

## 28. 最终建议

使用 Codex 开发这个产品时，最重要的不是“让 Codex 写更多代码”，而是让 Codex 在清晰边界内持续交付可验证的模块。

推荐执行顺序：

```text
1. 先审计，不急着改。
2. 先数据模型，不急着 UI。
3. 先证据链，不急着 RAG。
4. 先校对台，不急着全自动。
5. 先引用问答，不急着多 Agent。
6. 先本地轻量，不急着高级引擎。
7. 先导出迁移，不急着商业化。
```

最核心的 Codex 工作流：

```text
写清任务
→ Codex 分析
→ Codex 实现
→ Codex 跑测试
→ 人工审查
→ 合并
→ 更新 AGENTS.md / docs
→ 下一个任务
```

如果严格按照本文档推进，Codex 可以承担大部分工程实现工作，而人工主要负责方向控制、PR 审查、用户体验验收和关键技术取舍。
