import type { DomainId } from "./ids"
import type { ChunkId, EvidenceId } from "./evidence"
import type { SourceId } from "./source"

export type JobId = DomainId<"job">
export type CitationId = DomainId<"citation">
export type ModelTaskId = DomainId<"model_task">

export type ModelTaskKind =
  | "chat"
  | "summarize"
  | "embed"
  | "web_search"
  | "research"
  | "lint"
  | "extract_entities"

export interface Citation {
  id: CitationId
  source_id: SourceId
  evidence_id: EvidenceId
  chunk_id?: ChunkId
  locator?: string
  quote?: string
}

export interface ModelTask {
  id: ModelTaskId
  kind: ModelTaskKind
  provider?: string
  model?: string
  privacy_mode: "local_only" | "allow_cloud_models" | "allow_network"
  created_at: string
  metadata?: Record<string, unknown>
}

export interface Job {
  id: JobId
  task_id?: ModelTaskId
  status: "queued" | "running" | "succeeded" | "failed" | "cancelled"
  created_at: string
  updated_at: string
  error?: string
}
