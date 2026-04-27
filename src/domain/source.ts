import type { DomainId } from "./ids"

export type SourceDraftId = DomainId<"source_draft">
export type SourceId = DomainId<"source">

export type SourceKind =
  | "webpage"
  | "video"
  | "file"
  | "chat_message"
  | "image"
  | "audio"
  | "note"

export type SourceStatus =
  | "draft"
  | "captured"
  | "processing"
  | "ready"
  | "failed"
  | "archived"

export interface SourceDraft {
  id: SourceDraftId
  kind: SourceKind
  original_locator?: string
  title?: string
  captured_at: string
  input_path?: string
  input_text?: string
  metadata?: Record<string, unknown>
}

export interface Source {
  id: SourceId
  draft_id?: SourceDraftId
  kind: SourceKind
  status: SourceStatus
  title?: string
  original_locator?: string
  captured_at: string
  raw_path: string
  readable_path?: string
  metadata_path?: string
  ingest_log_path?: string
  metadata?: Record<string, unknown>
}
