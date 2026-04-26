# 本地优先个人 AI 知识库技术架构详细设计文档

**文档路径**：`docs/TECH_ARCHITECTURE.md`  
**文档版本**：v1.0  
**文档类型**：技术架构详细设计  
**产品类型**：本地优先个人 AI 知识库 / 资料收集与研究工作台  
**主二开底座**：LLM Wiki  
**参考项目**：Karakeep、ArchiveBox、R2R、RAGFlow、AFFiNE、AppFlowy、Onyx  
**目标平台**：Windows、macOS，后续支持 Linux、移动端辅助入口  

---

## 1. 文档目标

本文档用于指导本地优先个人 AI 知识库产品的技术设计与二次开发实施。

本文档重点回答：

1. 系统整体架构如何设计。
2. LLM Wiki 如何作为主底座进行二次开发。
3. Karakeep、ArchiveBox、R2R、RAGFlow 等能力如何被吸收或插件化。
4. 如何实现本地优先、低部署复杂度、可扩展、可迁移的架构。
5. 如何设计资料采集、证据链、解析、校对、索引、问答、研究工作台等核心模块。
6. 如何兼顾默认轻量体验和高级 RAG / GraphRAG / 复杂文档解析能力。

---

## 2. 架构设计原则

### 2.1 Local-first

系统默认在用户本地运行，核心数据默认存储在本地文件系统与本地数据库中。

云模型、云同步、外部知识引擎均应作为可选能力，而非默认强依赖。

### 2.2 Evidence-first

系统不应只保存摘要和向量索引，而应优先保存原始证据链，包括：

- 原始 URL
- HTML
- Markdown
- 截图
- PDF
- 视频字幕
- 转写
- 图片
- 元数据
- 抓取日志
- 人工校对记录

### 2.3 File-first

知识库数据应尽可能使用开放、可读、可迁移的文件格式保存：

- Markdown
- JSON
- JSONL
- HTML
- PNG / JPG
- PDF
- SQLite

即使应用不可用，用户也应能直接访问核心资料。

### 2.4 Human-in-the-loop

自动解析、自动摘要、自动切片、自动实体抽取和自动研究均应可校对、可修改、可回滚。

人工校对台是核心系统模块，不是附属功能。

### 2.5 Model-agnostic

系统不绑定特定模型服务。

应支持：

- 本地模型
- OpenAI-compatible API
- 国内外云模型
- embedding 模型
- reranker
- 多模态模型
- 语音转写模型

所有模型调用必须通过 Model Router。

### 2.6 Connector-based Ingestion

采集入口应统一抽象为 Connector，不应只围绕微信或某一个平台设计。

以下入口都应输出统一 SourceDraft / Source 对象：

- 浏览器插件
- URL 手动输入
- 本地文件导入
- RSS
- 聊天工具
- 移动端分享
- 本地文件夹监听
- Email Forward
- API / Webhook

### 2.7 Pluggable Engine

R2R、RAGFlow、ArchiveBox、外部向量库、外部图数据库等高级能力应以插件或 sidecar 形式接入。

默认版本不强制用户部署复杂服务。

### 2.8 Graceful Degradation

当用户没有配置云模型、没有安装本地模型、没有启用高级引擎时，系统仍应支持：

- 本地资料浏览
- 基础搜索
- 查看原始证据
- Wiki 编辑
- 导出迁移
- 查看历史资料

---

## 3. 总体架构概览

### 3.1 架构分层

```text
┌─────────────────────────────────────────────────────────────┐
│                         Client Layer                         │
│ Desktop App / Browser Extension / Mobile Share / Chat Bots   │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                      Application Layer                       │
│ Workspace / Inbox / Review / Wiki / QA / Research / Studio   │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                       Ingestion Layer                        │
│ Connectors / Web Capture / File Import / Video / OCR / Parse │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                        Evidence Layer                        │
│ Raw Store / Snapshot / Markdown / Media / Transcript / Logs  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                       Knowledge Layer                        │
│ Wiki Pages / Chunks / Citations / Entities / Graph / Claims  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                       Retrieval Layer                        │
│ FTS / BM25 / Vector / Rerank / Graph Expansion / Filters     │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                         Model Layer                          │
│ Model Router / Local LLM / Cloud LLM / Embedding / ASR / VLM │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    Optional Engine Layer                     │
│ R2R Adapter / RAGFlow Adapter / ArchiveBox Adapter           │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    Observability Layer                       │
│ Query Logs / Ingestion Logs / Eval Sets / Feedback / Metrics │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 核心数据流

```text
外部资料
  ↓
Connector 采集
  ↓
SourceDraft 标准化
  ↓
Source 创建
  ↓
Evidence Store 原始证据保存
  ↓
Parser Pipeline 解析
  ↓
readable.md + summary.md
  ↓
Review Queue 人工校对
  ↓
Wiki 化入库
  ↓
Chunk / Citation / Entity / Graph / Index 构建
  ↓
问答 / 搜索 / 研究工作台
  ↓
研究产物回写 Wiki
```

### 3.3 默认轻量架构

第一阶段默认架构应尽量简单：

```text
Desktop App
  ├── Local API Server
  ├── Local Workspace Directory
  ├── SQLite Metadata DB
  ├── Markdown / JSON / JSONL Files
  ├── SQLite FTS5 or Tantivy Index
  ├── Lightweight Vector Store
  ├── Model Router
  └── Browser Extension Bridge
```

默认不强制依赖：

```text
Docker
Postgres
Redis
Neo4j
Qdrant
Milvus
Elasticsearch
RAGFlow
R2R
ArchiveBox
```

### 3.4 高级插件架构

高级用户可以按需启用：

```text
Advanced Mode
  ├── R2R Sidecar：高级 RAG / GraphRAG / Deep Research API
  ├── RAGFlow Sidecar：复杂文档解析 / 强引用 / 切片可视化
  ├── ArchiveBox Sidecar：完整网页归档 / WARC / 多格式快照
  ├── External Vector DB：Qdrant / pgvector
  ├── External Graph DB：Neo4j / Kuzu
  └── External Object Storage：S3 / MinIO / 本地 NAS
```

---

## 4. 推荐技术栈

### 4.1 桌面端

优先方案：

```text
Tauri + React + TypeScript + Rust
```

原因：

1. Tauri 包体较小，适合本地个人工具。
2. Rust 适合本地文件系统、进程管理、加密和跨平台能力。
3. React + TypeScript 适合构建复杂工作台界面。
4. 跨平台支持 Windows、macOS、Linux。

备选方案：

```text
Electron + React + TypeScript
```

适用场景：

1. 原 LLM Wiki 前端/桌面壳基于 Electron。
2. 团队希望更快迭代桌面端。
3. 需要大量复用 Node.js 生态。
4. Codex 审计后判断 Electron 改造成本更低。

### 4.2 前端技术栈

```text
React
TypeScript
Vite
Tailwind CSS
shadcn/ui 或同类组件库
TanStack Query
Zustand / Redux Toolkit
TipTap / Milkdown / Monaco / CodeMirror
React Flow / Cytoscape / Sigma.js
```

| 技术 | 用途 |
|---|---|
| React | 主 UI 框架 |
| TypeScript | 类型安全 |
| Tailwind CSS | 快速样式开发 |
| TanStack Query | API 状态管理 |
| Zustand / Redux Toolkit | 本地状态管理 |
| TipTap / Milkdown | Markdown / 富文本编辑 |
| Monaco / CodeMirror | JSON、Markdown、配置编辑 |
| React Flow / Cytoscape | 图谱与流程视图 |

### 4.3 本地服务层

建议采用混合架构：

```text
Rust / Tauri Commands：本地权限、文件、进程、加密
Node.js：前端生态、插件管理、浏览器插件通信
Python：解析、AI pipeline、RAG、模型调用、文档处理
```

第一阶段建议沿用 LLM Wiki 原有后端结构，再逐步抽象模块边界。

### 4.4 本地数据库

P0：

```text
SQLite
SQLite FTS5
JSON / JSONL
Markdown Files
```

P1：

```text
Tantivy 或 SQLite FTS5 增强全文检索
LanceDB / sqlite-vec / sqlite-vss 作为轻量向量存储
Kuzu / DuckDB / JSON Graph 作为轻量图谱存储
```

P2：

```text
Qdrant / pgvector / Neo4j / R2R / RAGFlow 可选
```

### 4.5 采集与解析技术栈

| 场景 | 推荐技术 |
|---|---|
| 网页正文抽取 | Readability.js |
| HTML 转 Markdown | Turndown |
| 页面截图/PDF | Playwright |
| 轻量无头浏览器 | Lightpanda，后期评估 |
| 视频下载/字幕 | yt-dlp |
| 音视频处理 | ffmpeg |
| 本地转写 | faster-whisper / Whisper.cpp |
| OCR | Tesseract / PaddleOCR / RapidOCR |
| PDF 解析 | PyMuPDF / pdfplumber / Docling / MinerU |
| Office 文档 | python-docx / python-pptx / LibreOffice headless 可选 |
| 图片描述 | 多模态模型 API / 本地 VLM |

### 4.6 模型接入

P0：

```text
OpenAI-compatible API
Ollama
LM Studio
```

P1：

```text
Claude
Gemini
DeepSeek
Qwen / 通义千问
智谱
Moonshot
本地 embedding
本地 reranker
```

---

## 5. 代码结构建议

### 5.1 Monorepo 结构

```text
repo/
  apps/
    desktop/              # Tauri/Electron 桌面应用
    web/                  # 可选 Web UI
    browser-extension/    # 浏览器插件
  packages/
    ui/                   # 通用 UI 组件
    sdk/                  # TypeScript SDK
    shared-types/         # 共享类型定义
  core/
    workspace/            # 工作区管理
    ingestion/            # 采集与解析核心
    evidence/             # 证据链存储
    wiki/                 # Wiki 管理
    retrieval/            # 搜索、索引、RAG
    research/             # 深度研究工作流
    model-router/         # 模型路由
    observability/        # 日志与评测
  connectors/
    browser/
    local-file/
    rss/
    telegram/
    email/
    wecom/
    whatsapp/
  adapters/
    r2r/
    ragflow/
    archivebox/
    ollama/
    openai-compatible/
  scripts/
  docs/
  AGENTS.md
```

### 5.2 核心模块边界

| 模块 | 职责 | 不负责 |
|---|---|---|
| Workspace | 知识库目录、配置、迁移 | 不处理具体 AI 任务 |
| Ingestion | 采集、解析、任务队列 | 不做最终问答 |
| Evidence | 原始证据保存与读取 | 不做内容生成 |
| Wiki | Wiki 页面管理、链接、版本 | 不做底层抓取 |
| Retrieval | 检索、切片、索引、重排 | 不负责 UI |
| Model Router | 模型选择与调用 | 不决定业务流程 |
| Research | 研究计划、步骤、报告 | 不直接管理原始文件 |
| Observability | 日志、反馈、评测 | 不参与核心生成逻辑 |

---

## 6. 本地工作区设计

### 6.1 工作区目录结构

```text
KnowledgeBase/
  manifest.json
  config/
    workspace.json
    models.json
    connectors.json
    privacy.json
    plugins.json
  raw/
    sources/
      {source_id}/
        source.json
        original.html
        readable.md
        summary.md
        screenshot.png
        page.pdf
        transcript.md
        images.json
        chunks.jsonl
        citations.json
        graph.json
        review.json
        ingest.log
        media/
  wiki/
    pages/
    entities/
    topics/
    projects/
    research/
  index/
    fts/
    vector/
    graph/
    cache/
  db/
    metadata.sqlite
    jobs.sqlite
    logs.sqlite
  review/
    queue.jsonl
    history.jsonl
  exports/
  temp/
  logs/
```

### 6.2 manifest.json

```json
{
  "workspace_id": "kb_001",
  "name": "My Knowledge Base",
  "version": "1.0.0",
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-01-01T00:00:00Z",
  "schema_version": "2026.1",
  "app_version": "0.1.0"
}
```

### 6.3 workspace.json

```json
{
  "default_language": "zh-CN",
  "archive_level": "standard",
  "require_review": true,
  "auto_ingest": false,
  "privacy_mode": "allow_cloud",
  "indexing": {
    "enable_vector": true,
    "enable_fts": true,
    "enable_graph": false
  }
}
```

---

## 7. 核心数据模型

### 7.1 Source

Source 是所有采集资料的标准对象。

```json
{
  "id": "source_xxx",
  "type": "webpage",
  "title": "string",
  "original_url": "string",
  "connector": "browser",
  "captured_at": "datetime",
  "status": "pending_review",
  "language": "zh-CN",
  "hash": "content_hash",
  "source_context": {
    "sender": "optional",
    "chat_name": "optional",
    "message_id": "optional",
    "shared_text": "optional"
  },
  "paths": {
    "html": "raw/sources/source_xxx/original.html",
    "readable": "raw/sources/source_xxx/readable.md",
    "summary": "raw/sources/source_xxx/summary.md",
    "screenshot": "raw/sources/source_xxx/screenshot.png",
    "pdf": "raw/sources/source_xxx/page.pdf",
    "media": "raw/sources/source_xxx/media"
  },
  "metadata": {},
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### 7.2 Evidence

Evidence 是可引用证据，通常来自 Source 的某个段落、页面、视频时间点、图片或表格。

```json
{
  "id": "evidence_xxx",
  "source_id": "source_xxx",
  "chunk_id": "chunk_xxx",
  "type": "text | image | video_timestamp | table | file_section",
  "text": "string",
  "location": {
    "page": 1,
    "paragraph": 12,
    "timestamp": "00:03:21",
    "xpath": "optional"
  },
  "human_verified": false,
  "confidence": 0.82,
  "created_at": "datetime"
}
```

### 7.3 Chunk

```json
{
  "id": "chunk_xxx",
  "source_id": "source_xxx",
  "text": "string",
  "start_offset": 0,
  "end_offset": 500,
  "tokens": 320,
  "section_title": "string",
  "embedding_id": "emb_xxx",
  "metadata": {
    "language": "zh-CN",
    "source_type": "webpage"
  }
}
```

### 7.4 WikiPage

```json
{
  "id": "wiki_xxx",
  "title": "string",
  "type": "source_summary | concept | entity | topic | project | research | comparison | timeline",
  "path": "wiki/pages/page.md",
  "linked_sources": ["source_xxx"],
  "linked_entities": ["entity_xxx"],
  "tags": ["tag1", "tag2"],
  "frontmatter": {},
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### 7.5 Entity

```json
{
  "id": "entity_xxx",
  "name": "string",
  "type": "person | organization | product | concept | place | event | claim",
  "aliases": [],
  "description": "string",
  "source_ids": [],
  "wiki_page_id": "wiki_xxx",
  "confidence": 0.8,
  "human_verified": false
}
```

### 7.6 Relation

```json
{
  "id": "relation_xxx",
  "subject_id": "entity_a",
  "predicate": "supports | opposes | related_to | part_of | causes | compares_with",
  "object_id": "entity_b",
  "evidence_ids": ["evidence_xxx"],
  "confidence": 0.75,
  "human_verified": false
}
```

### 7.7 Project

```json
{
  "id": "project_xxx",
  "name": "写小说产品研究",
  "description": "string",
  "source_ids": [],
  "source_pack_ids": [],
  "wiki_page_ids": [],
  "research_run_ids": [],
  "created_at": "datetime"
}
```

### 7.8 SourcePack

```json
{
  "id": "pack_xxx",
  "project_id": "project_xxx",
  "name": "核心资料包",
  "purpose": "分析写小说产品方向",
  "source_ids": [],
  "filters": {},
  "created_at": "datetime"
}
```

### 7.9 ResearchRun

```json
{
  "id": "research_xxx",
  "goal": "string",
  "source_pack_id": "pack_xxx",
  "status": "planning | running | waiting_user | completed | failed",
  "plan": [],
  "steps": [],
  "outputs": [],
  "citations": [],
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

---

## 8. Ingestion Pipeline 设计

### 8.1 Pipeline 总览

```text
Input
  ↓
Connector Normalize
  ↓
Deduplication
  ↓
Raw Capture
  ↓
Content Extraction
  ↓
Evidence Store Write
  ↓
Summary Generation
  ↓
Chunking
  ↓
Entity Extraction
  ↓
Review Queue
  ↓
Wiki Ingest
  ↓
Index Build
```

### 8.2 Job 状态机

```text
created
  → queued
  → capturing
  → captured
  → extracting
  → extracted
  → generating
  → generated
  → pending_review
  → approved
  → indexing
  → indexed
  → completed
```

异常状态：

```text
failed_capture
failed_extract
failed_generate
failed_index
cancelled
```

### 8.3 Pipeline Step 接口

```ts
interface PipelineStep<Input, Output> {
  name: string;
  run(input: Input, context: PipelineContext): Promise<Output>;
  rollback?(input: Input, context: PipelineContext): Promise<void>;
}
```

### 8.4 Connector 接口

```ts
interface Connector {
  id: string;
  name: string;
  type: 'browser' | 'file' | 'rss' | 'chat' | 'email' | 'api';
  capture(input: ConnectorInput): Promise<SourceDraft>;
  validateConfig(config: unknown): Promise<boolean>;
}
```

### 8.5 Parser 接口

```ts
interface Parser {
  id: string;
  supportedTypes: SourceType[];
  parse(source: Source): Promise<ParsedContent>;
}
```

### 8.6 Chunker 接口

```ts
interface Chunker {
  id: string;
  chunk(content: ParsedContent, options: ChunkOptions): Promise<Chunk[]>;
}
```

---

## 9. Evidence Store 设计

### 9.1 存储策略

Evidence Store 采用文件系统 + SQLite 元数据混合存储。

1. 大文件与开放格式资料存文件系统。
2. 元数据、状态、索引映射存 SQLite。
3. 证据引用映射存 JSONL + SQLite 双写。
4. 用户可通过文件系统直接浏览 raw 与 wiki。

### 9.2 归档等级

| 等级 | 保存内容 | 适合用户 |
|---|---|---|
| light | URL、readable.md、summary.md、metadata | 轻量用户 |
| standard | HTML、Markdown、截图、摘要、chunks、metadata | 默认用户 |
| full | HTML、Markdown、截图、PDF、media、transcript、WARC 可选 | 重度研究用户 |

### 9.3 证据引用映射

```json
{
  "answer_id": "answer_xxx",
  "claim": "string",
  "evidence_ids": ["evidence_001", "evidence_002"],
  "source_ids": ["source_001"],
  "confidence": 0.84
}
```

---

## 10. Review Console 设计

### 10.1 Review 对象

```json
{
  "id": "review_xxx",
  "source_id": "source_xxx",
  "status": "pending | approved | rejected | needs_regeneration",
  "checks": {
    "title": "pending",
    "summary": "pending",
    "tags": "pending",
    "chunks": "pending",
    "entities": "pending",
    "relations": "pending"
  },
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### 10.2 校对层级

1. 轻量校对：标题、摘要、标签、是否入库。
2. 标准校对：全文、图片描述、关键引用、分类。
3. 专家校对：chunk、实体、关系、图谱、检索权重。

### 10.3 版本与回滚

每次人工修改生成 Patch：

```json
{
  "patch_id": "patch_xxx",
  "target_type": "summary | readable | chunks | entity | relation",
  "target_id": "string",
  "before": {},
  "after": {},
  "operator": "user",
  "created_at": "datetime"
}
```

---

## 11. Wiki 管理设计

### 11.1 Wiki 生成原则

1. Source 入库后生成 Source Summary 页面。
2. 多个 Source 可合并到 Topic 页面。
3. 实体可形成 Entity 页面。
4. 研究产物回写为 Research 页面。
5. 所有 Wiki 页面应保留引用来源。

### 11.2 Markdown Frontmatter

```yaml
---
id: wiki_xxx
type: source_summary
title: 示例页面
sources:
  - source_xxx
tags:
  - AI
  - 知识库
entities:
  - entity_xxx
created_at: 2026-01-01T00:00:00Z
updated_at: 2026-01-01T00:00:00Z
generated_by: model_name
human_verified: false
---
```

### 11.3 Wiki Link

使用 `[[Page Name]]` 表示内部链接。

系统应维护 backlink：

```json
{
  "page_id": "wiki_a",
  "links_to": ["wiki_b", "wiki_c"],
  "linked_by": ["wiki_d"]
}
```

---

## 12. 检索与 RAG 详细设计

### 12.1 默认检索流程

```text
User Query
  ↓
Query Understanding
  ↓
Scope Filter：全局 / 项目 / Source Pack
  ↓
FTS / BM25 Search
  ↓
Vector Search
  ↓
Wiki Link / Graph Expansion
  ↓
Candidate Merge
  ↓
Rerank
  ↓
Citation Pack Build
  ↓
Answer Generation
  ↓
Citation Validation
  ↓
Response
```

### 12.2 Scope 控制

检索范围必须支持：

1. 全局知识库。
2. 指定项目。
3. 指定研究包。
4. 指定资料。
5. 指定标签。
6. 指定来源类型。
7. 指定时间范围。

### 12.3 Query Understanding

```json
{
  "intent": "qa | summarize | compare | research | find_source | extract",
  "keywords": [],
  "entities": [],
  "time_range": null,
  "source_filters": {},
  "needs_citations": true
}
```

### 12.4 Candidate Merge

候选合并策略：

```text
score = w1 * bm25_score
      + w2 * vector_score
      + w3 * rerank_score
      + w4 * graph_score
      + w5 * human_verified_bonus
      + w6 * freshness_score
```

### 12.5 Citation Pack

生成回答前构造 Citation Pack：

```json
{
  "query": "string",
  "evidences": [
    {
      "evidence_id": "evidence_xxx",
      "source_id": "source_xxx",
      "text": "string",
      "location": {},
      "human_verified": false
    }
  ]
}
```

### 12.6 Answer Contract

模型输出应遵守结构：

```json
{
  "answer": "string",
  "claims": [
    {
      "text": "string",
      "evidence_ids": ["evidence_xxx"],
      "confidence": 0.8
    }
  ],
  "uncertainties": [],
  "suggested_followups": []
}
```

### 12.7 Citation Validation

系统在模型回答后执行：

1. 检查 evidence_id 是否存在。
2. 检查 claim 是否被 evidence 支撑。
3. 检查是否出现未引用的重要断言。
4. 标记低置信答案。
5. 无证据时展示“不确定”。

---

## 13. 模型路由器设计

### 13.1 Model Router 职责

1. 管理模型提供商。
2. 管理 API Key。
3. 按任务选择模型。
4. 控制隐私策略。
5. 记录调用日志。
6. 支持 fallback。
7. 支持本地/云混合。

### 13.2 Provider 接口

```ts
interface ModelProvider {
  id: string;
  type: 'local' | 'cloud';
  listModels(): Promise<ModelInfo[]>;
  chat(request: ChatRequest): Promise<ChatResponse>;
  embed?(request: EmbedRequest): Promise<EmbedResponse>;
  rerank?(request: RerankRequest): Promise<RerankResponse>;
  transcribe?(request: TranscribeRequest): Promise<TranscribeResponse>;
}
```

### 13.3 任务路由配置

```json
{
  "tasks": {
    "summary": "gpt-4o-mini",
    "qa": "claude-sonnet",
    "deep_research": "reasoning-model",
    "embedding": "local-bge-m3",
    "rerank": "local-bge-reranker",
    "vision": "gemini-vision",
    "transcription": "faster-whisper-local"
  }
}
```

### 13.4 隐私策略

```json
{
  "privacy_mode": "local_only | allow_cloud | ask_every_time",
  "sensitive_projects": ["project_private"],
  "redaction": {
    "enabled": true,
    "patterns": ["email", "phone", "api_key"]
  }
}
```

---

## 14. 深度研究工作流设计

### 14.1 Research Workflow

```text
Goal Input
  ↓
Research Planner
  ↓
Source Scope Selection
  ↓
Sub-question Generation
  ↓
Evidence Retrieval
  ↓
Intermediate Notes
  ↓
Gap Detection
  ↓
Optional Web Search
  ↓
Synthesis
  ↓
Report Generation
  ↓
Citation Validation
  ↓
User Review
  ↓
Wiki Write-back
```

### 14.2 Research Plan 数据结构

```json
{
  "goal": "我要做一个写小说产品",
  "questions": [
    "已有资料中用户痛点是什么？",
    "竞品有哪些功能？",
    "AI 能在哪些环节提供价值？"
  ],
  "required_sources": [],
  "expected_outputs": ["竞品表", "机会点", "MVP 建议"],
  "risks": []
}
```

### 14.3 Research Step

```json
{
  "step_id": "step_001",
  "type": "retrieve | analyze | compare | synthesize | write",
  "input": {},
  "output": {},
  "evidence_ids": [],
  "status": "completed"
}
```

### 14.4 研究产物回写

研究完成后生成：

```text
wiki/research/{research_id}.md
wiki/projects/{project_id}/report.md
raw/sources/{research_id}/citations.json
```

并创建 Wiki links、Evidence links、Entity links。

---

## 15. 连接器系统设计

### 15.1 Connector 类型

| 类型 | P0 | P1 | P2 |
|---|---:|---:|---:|
| Browser Extension | 是 | 是 | 是 |
| Local File | 是 | 是 | 是 |
| URL Input | 是 | 是 | 是 |
| Folder Watcher | 是 | 是 | 是 |
| RSS | 否 | 是 | 是 |
| Telegram | 否 | 是 | 是 |
| Email Forward | 否 | 是 | 是 |
| WhatsApp | 否 | 是 | 是 |
| WeCom / 企业微信 | 否 | 是 | 是 |
| 飞书 / 钉钉 | 否 | 是 | 是 |
| Google Drive / Dropbox | 否 | 否 | 是 |
| Obsidian / Notion Import | 否 | 否 | 是 |

### 15.2 Browser Extension 架构

```text
Browser Extension
  ├── Capture Current Page
  ├── Capture Selected Text
  ├── Capture Images
  ├── Readability Extraction
  ├── Send to Local App
  └── Auth with Local Token
```

浏览器插件与本地 App 通信：

1. localhost HTTP server。
2. Native Messaging。
3. 自定义 URL Scheme。

第一阶段建议：localhost + local auth token。

### 15.3 Chat Bot 连接器

聊天工具连接器统一输出 SourceDraft：

```text
Chat Message
  ↓
Bot Receiver
  ↓
URL / File / Text Extractor
  ↓
SourceDraft
  ↓
Ingestion Queue
```

微信策略：

1. 不优先依赖个人微信非官方协议。
2. 优先支持企业微信、公众号、小程序分享、移动端 Share Sheet、Email 转发。
3. 国内用户可以通过浏览器插件和手机分享作为兜底。

---

## 16. 高级引擎插件设计

### 16.1 插件总接口

```ts
interface EngineAdapter {
  id: string;
  name: string;
  status(): Promise<EngineStatus>;
  ingest?(source: Source): Promise<void>;
  search?(query: SearchRequest): Promise<SearchResult[]>;
  ask?(request: QARequest): Promise<QAResponse>;
  buildGraph?(sources: Source[]): Promise<GraphResult>;
}
```

### 16.2 R2R Adapter

用途：

1. 高级 hybrid search。
2. GraphRAG。
3. Deep Research API。
4. 多集合管理。

接入模式：

```text
本地 App
  ↓
R2R Adapter
  ↓
R2R HTTP API
```

同步策略：

1. 用户启用后选择同步哪些项目或 Source Pack。
2. 系统将 Source / Chunk / Metadata 推送到 R2R。
3. 问答时可选择使用默认引擎或 R2R 引擎。

### 16.3 RAGFlow Adapter

用途：

1. 复杂 PDF / Office 文档解析。
2. 强引用问答。
3. 切片可视化。
4. 复杂文档理解。

接入模式：

1. 用户启用 RAGFlow sidecar。
2. 复杂文档发送至 RAGFlow 解析。
3. 解析结果回写 Evidence Store。
4. 不让 RAGFlow 成为唯一数据源。

### 16.4 ArchiveBox Adapter

用途：

1. Full archive。
2. WARC。
3. 多格式网页快照。
4. 长期网页证据保存。

接入模式：

1. 默认实现 ArchiveBox-style 轻量证据存储。
2. 高级模式下调用 ArchiveBox 完整服务。
3. ArchiveBox 输出回写到 Source 目录。

---

## 17. Observability 与评测设计

### 17.1 日志类型

```text
ingestion.log
model_calls.log
retrieval.log
qa.log
research.log
review.log
export.log
error.log
```

### 17.2 Query Log

```json
{
  "query_id": "query_xxx",
  "query": "string",
  "scope": {},
  "retrieved_chunks": [],
  "reranked_chunks": [],
  "used_evidences": [],
  "model": "string",
  "latency_ms": 1200,
  "token_usage": {},
  "user_feedback": null,
  "created_at": "datetime"
}
```

### 17.3 Eval Cases

用户可以将高价值问答保存为 eval case：

```json
{
  "eval_id": "eval_xxx",
  "question": "string",
  "expected_sources": [],
  "expected_answer_notes": "string",
  "tags": [],
  "created_at": "datetime"
}
```

### 17.4 质量指标

1. 入库成功率。
2. 抽取成功率。
3. 摘要人工修改率。
4. 检索命中率。
5. 引用点击率。
6. 引用错误率。
7. 答案有用率。
8. 深度研究完成率。
9. 研究报告采纳率。

---

## 18. 安全与隐私设计

### 18.1 API Key 管理

1. API Key 使用系统 Keychain / Credential Manager / 加密文件保存。
2. 不明文写入日志。
3. 导出知识库时默认不导出 API Key。
4. 支持一键删除所有 Key。

### 18.2 云模型数据提示

当用户调用云模型处理本地资料时，应明确提示：

1. 将发送哪些文本。
2. 发送给哪个服务商。
3. 是否包含原始资料。
4. 是否允许保存该设置。

### 18.3 敏感项目

项目可以设置为：

```text
local_only
allow_cloud_summary_only
allow_cloud_full_context
```

### 18.4 本地加密

P1 支持：

1. 知识库目录加密。
2. 单项目加密。
3. 敏感 Source 加密。
4. 应用锁。

---

## 19. 导出与迁移设计

### 19.1 导出包结构

```text
export.zip
  manifest.json
  raw/
  wiki/
  projects/
  research/
  graph/
  chunks.jsonl
  citations.jsonl
  entities.jsonl
  relations.jsonl
  evals.jsonl
  rebuild_index.md
```

### 19.2 导出类型

1. 完整知识库导出。
2. 项目导出。
3. Source Pack 导出。
4. 单条资料导出。
5. 研究报告导出。
6. Obsidian 兼容导出。
7. Markdown + assets 导出。
8. JSONL 机器可读导出。

### 19.3 导入策略

1. 校验 manifest。
2. 检查 schema_version。
3. 拷贝 raw 与 wiki。
4. 重建 SQLite 元数据。
5. 重建全文索引。
6. 可选重建向量索引。
7. 可选重建图谱索引。

---

## 20. 性能设计

### 20.1 数据规模目标

P0：

```text
1 万条 Source
10 万个 Chunk
本地全文检索可用
基础问答可用
```

P1：

```text
10 万条 Source
100 万个 Chunk
增量索引
异步处理
分项目索引
```

### 20.2 性能策略

1. Ingestion 异步队列。
2. 大文件懒解析。
3. 向量索引后台构建。
4. 搜索按 scope 限制范围。
5. 媒体文件不进入默认全文索引。
6. 支持清理缓存。
7. 支持按项目归档冷数据。
8. 支持索引重建。

### 20.3 后台任务队列

P0 可以使用 SQLite jobs 表。

```json
{
  "job_id": "job_xxx",
  "type": "capture | parse | summarize | index | research",
  "status": "queued | running | completed | failed",
  "payload": {},
  "attempts": 0,
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

---

## 21. API 设计草案

### 21.1 Workspace API

```text
POST /api/workspaces
GET /api/workspaces/current
POST /api/workspaces/open
POST /api/workspaces/export
POST /api/workspaces/import
```

### 21.2 Source API

```text
POST /api/sources/import-url
POST /api/sources/import-file
POST /api/sources/import-text
GET /api/sources
GET /api/sources/:id
POST /api/sources/:id/parse
POST /api/sources/:id/regenerate-summary
POST /api/sources/:id/approve
POST /api/sources/:id/reject
DELETE /api/sources/:id
```

### 21.3 Review API

```text
GET /api/reviews
GET /api/reviews/:id
POST /api/reviews/:id/approve
POST /api/reviews/:id/request-regeneration
PATCH /api/reviews/:id
```

### 21.4 Wiki API

```text
GET /api/wiki/pages
POST /api/wiki/pages
GET /api/wiki/pages/:id
PATCH /api/wiki/pages/:id
DELETE /api/wiki/pages/:id
GET /api/wiki/backlinks/:id
```

### 21.5 Search / QA API

```text
POST /api/search
POST /api/qa/query
GET /api/qa/history
GET /api/qa/:id/citations
POST /api/qa/:id/feedback
```

### 21.6 Research API

```text
POST /api/projects
GET /api/projects
GET /api/projects/:id
POST /api/source-packs
POST /api/research/plan
POST /api/research/run
GET /api/research/:id
POST /api/research/:id/write-back
```

### 21.7 Model API

```text
GET /api/models/providers
POST /api/models/providers
GET /api/models/list
POST /api/models/test
PATCH /api/models/tasks
```

---

## 22. 数据库表设计草案

```sql
CREATE TABLE sources (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  title TEXT,
  original_url TEXT,
  connector TEXT,
  status TEXT,
  language TEXT,
  hash TEXT,
  created_at TEXT,
  updated_at TEXT,
  metadata_json TEXT
);

CREATE TABLE evidences (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  chunk_id TEXT,
  type TEXT,
  text TEXT,
  location_json TEXT,
  human_verified INTEGER DEFAULT 0,
  confidence REAL,
  created_at TEXT
);

CREATE TABLE chunks (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  text TEXT,
  section_title TEXT,
  start_offset INTEGER,
  end_offset INTEGER,
  token_count INTEGER,
  embedding_id TEXT,
  metadata_json TEXT
);

CREATE TABLE wiki_pages (
  id TEXT PRIMARY KEY,
  title TEXT,
  type TEXT,
  path TEXT,
  tags_json TEXT,
  created_at TEXT,
  updated_at TEXT
);

CREATE TABLE entities (
  id TEXT PRIMARY KEY,
  name TEXT,
  type TEXT,
  aliases_json TEXT,
  description TEXT,
  confidence REAL,
  human_verified INTEGER DEFAULT 0
);

CREATE TABLE relations (
  id TEXT PRIMARY KEY,
  subject_id TEXT,
  predicate TEXT,
  object_id TEXT,
  evidence_ids_json TEXT,
  confidence REAL,
  human_verified INTEGER DEFAULT 0
);

CREATE TABLE jobs (
  id TEXT PRIMARY KEY,
  type TEXT,
  status TEXT,
  payload_json TEXT,
  attempts INTEGER DEFAULT 0,
  error TEXT,
  created_at TEXT,
  updated_at TEXT
);
```

---

## 23. 前端页面设计建议

### 23.1 页面列表

```text
Welcome / Onboarding
Workspace Dashboard
Inbox
Source Detail
Review Console
Wiki Home
Wiki Page Editor
Projects
Project Detail
Source Pack Builder
QA Chat
Research Workspace
Graph View
Studio Outputs
Export / Backup
Settings
Model Settings
Connector Settings
Observability
```

### 23.2 Inbox 页面

```text
左侧：状态筛选 / 来源筛选 / 标签筛选
中间：资料列表
右侧：选中资料预览 / 操作按钮
```

### 23.3 Source Detail 页面

```text
顶部：标题、来源、状态、操作
左侧 Tab：原始证据 / 全文版 / 摘要版 / Chunk / 引用 / 图谱 / 日志
右侧：元数据 / 标签 / 校对状态 / 项目归属
```

### 23.4 Research Workspace 页面

```text
左侧：研究计划和步骤
中间：当前步骤输出 / 报告编辑器
右侧：引用证据 / Source Pack / 缺口提示
底部：运行日志
```

---

## 24. 开发阶段拆解

### 24.1 M0：技术审计与骨架搭建

目标：确认主底座可二开。

任务：

1. 审计 LLM Wiki 代码结构。
2. 确认可 fork 与构建。
3. 跑通本地知识库目录。
4. 跑通网页导入 → Markdown → 摘要 → Wiki。
5. 跑通本地/云模型调用。

### 24.2 M1：MVP 核心链路

目标：完成可用闭环。

任务：

1. Inbox。
2. URL 导入。
3. 浏览器插件基础版。
4. 文件导入。
5. Evidence Store 标准结构。
6. 全文版和摘要版。
7. Review Console 基础版。
8. Wiki 入库。
9. 基础检索。
10. 引用式问答。
11. Source Pack。
12. 基础研究报告。
13. 导出。

### 24.3 M2：增强采集和检索

任务：

1. RSS。
2. Telegram / Email。
3. 视频链接处理。
4. OCR。
5. 图片描述。
6. BM25 + Vector + Rerank。
7. 图谱基础。
8. 研究计划模式。
9. 可观测性面板。

### 24.4 M3：高级引擎与插件

任务：

1. R2R Adapter。
2. RAGFlow Adapter。
3. ArchiveBox Adapter。
4. 插件系统。
5. 高级 Deep Research。
6. 知识缺口发现。
7. 冲突观点检测。
8. 私有化部署模式。

---

## 25. 关键技术风险与应对

### 25.1 LLM Wiki 成熟度风险

风险：主底座较新，代码可维护性和扩展性未知。

应对：

1. M0 必须进行代码审计。
2. 核心数据模型独立设计。
3. 避免深度绑定不可迁移实现。
4. 先生成 AUDIT_LLM_WIKI.md 和 REFACTOR_PLAN.md。

### 25.2 本地桌面跨平台风险

风险：Windows/macOS 文件路径、权限、沙箱、签名、自动更新复杂。

应对：

1. 标准化 workspace 目录。
2. 使用成熟桌面框架。
3. 自动更新后置。
4. 第一版先保证安装和数据目录稳定。

### 25.3 网页抓取风险

风险：登录态、动态渲染、反爬、付费墙导致抓取失败。

应对：

1. 浏览器插件优先抓取当前页面 DOM。
2. 服务端抓取作为补充。
3. 失败时保存截图和用户粘贴正文。
4. 所有失败记录 ingest.log。

### 25.4 模型成本与隐私风险

风险：云模型费用高，隐私资料外发。

应对：

1. 模型路由。
2. 隐私模式。
3. 本地模型优先。
4. 任务级模型配置。
5. 云调用前提示。

### 25.5 检索质量风险

风险：基础向量检索不稳定，答案引用不准。

应对：

1. 混合检索。
2. 重排。
3. 引用验证。
4. 人工反馈。
5. eval set。

### 25.6 部署复杂度失控风险

风险：过早接入 R2R/RAGFlow/ArchiveBox 导致安装门槛过高。

应对：

1. 默认轻量架构。
2. 高级能力 sidecar 化。
3. 插件启用前做依赖检测。
4. 插件失败不影响核心功能。

---

## 26. 架构验收标准

### 26.1 架构验收

1. 默认安装不依赖 Docker。
2. 用户数据默认保存在本地 workspace。
3. Source、Evidence、Wiki、Review、Research 数据模型可独立导出。
4. 模型 provider 可替换。
5. 检索引擎可替换。
6. 高级引擎不影响默认模式。

### 26.2 功能链路验收

1. URL 可入库并生成证据链。
2. 文件可入库并生成摘要。
3. 用户可校对并批准入库。
4. 系统可基于资料回答并显示引用。
5. 用户可创建 Source Pack 并生成研究报告。
6. 研究报告可回写 Wiki。
7. 知识库可完整导出并重建索引。

### 26.3 质量验收

1. 问答必须可追溯到 Evidence。
2. 无证据回答必须提示不确定。
3. 校对修改必须可回滚。
4. 原始证据不可被摘要覆盖。
5. 插件失败不影响核心知识库浏览。

---

## 27. MVP 技术任务拆解

| 编号 | 任务 | 优先级 |
|---|---|---:|
| T001 | 审计 LLM Wiki 架构 | P0 |
| T002 | 设计 Workspace 目录结构 | P0 |
| T003 | 实现 Source 数据模型 | P0 |
| T004 | 实现 URL 导入 | P0 |
| T005 | 实现网页正文抽取 | P0 |
| T006 | 实现 Evidence Store | P0 |
| T007 | 实现全文版/摘要版生成 | P0 |
| T008 | 实现 Review Queue | P0 |
| T009 | 实现 Wiki 入库 | P0 |
| T010 | 实现 SQLite 元数据层 | P0 |
| T011 | 实现基础全文检索 | P0 |
| T012 | 实现 OpenAI-compatible Adapter | P0 |
| T013 | 实现 Ollama Adapter | P0 |
| T014 | 实现引用式问答 | P0 |
| T015 | 实现 Source Pack | P0 |
| T016 | 实现基础 Research Run | P0 |
| T017 | 实现导出 | P0 |
| T018 | 实现浏览器插件基础版 | P0 |
| T019 | 实现文件导入 | P0 |
| T020 | 实现基础日志 | P0 |

---

## 28. 后续增强任务

| 编号 | 任务 | 优先级 |
|---|---|---:|
| E001 | RSS Connector | P1 |
| E002 | Telegram Connector | P1 |
| E003 | Email Forward Connector | P1 |
| E004 | 视频链接处理 | P1 |
| E005 | faster-whisper 集成 | P1 |
| E006 | OCR 集成 | P1 |
| E007 | 图片描述 | P1 |
| E008 | BM25 + Vector 混合检索 | P1 |
| E009 | Reranker 集成 | P1 |
| E010 | Entity Extraction | P1 |
| E011 | Graph View | P1 |
| E012 | Research Planner | P1 |
| E013 | Gap Detection | P1 |
| E014 | Conflict Detection | P1 |
| E015 | R2R Adapter | P2 |
| E016 | RAGFlow Adapter | P2 |
| E017 | ArchiveBox Adapter | P2 |
| E018 | Plugin SDK | P2 |
| E019 | 私有化部署模式 | P2 |
| E020 | 移动端 App | P2 |

---

## 29. 最终技术建议

### 29.1 推荐落地路线

```text
阶段 1：LLM Wiki 深度二开，完成本地知识库核心闭环
阶段 2：吸收 Karakeep，增强 Inbox、浏览器插件、移动分享、RSS、视频链接
阶段 3：吸收 ArchiveBox，强化证据链标准和归档等级
阶段 4：增强检索层，实现 BM25 + Vector + Rerank + Graph Expansion
阶段 5：R2R/RAGFlow 插件化，面向高级用户提供强 RAG 和复杂文档解析
阶段 6：研究工作台、Skill 系统、可观测性和评测体系成熟化
```

### 29.2 最重要的架构取舍

第一版一定要避免“多项目原样拼装”。

正确方式是：

```text
LLM Wiki 做主心骨
Karakeep 做采集体验参考
ArchiveBox 做证据链标准参考
R2R/RAGFlow 做可选高级引擎
AFFiNE/AppFlowy 做工作台交互参考
Onyx 做企业连接器与搜索思想参考
```

### 29.3 核心工程目标

最终系统应具备以下工程特征：

1. 一个本地 App。
2. 一个本地知识库目录。
3. 一个统一数据模型。
4. 多入口采集。
5. 完整证据链。
6. 可校对入库。
7. 可引用问答。
8. 可回写研究。
9. 可导出迁移。
10. 可插拔高级引擎。
