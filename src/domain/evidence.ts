import type { DomainId } from "./ids"
import type { SourceId } from "./source"

export type EvidenceId = DomainId<"evidence">
export type ChunkId = DomainId<"chunk">

export type EvidenceType =
  | "paragraph"
  | "section"
  | "page"
  | "table"
  | "image"
  | "video_timestamp"
  | "file"

export type VerificationStatus =
  | "unreviewed"
  | "approved"
  | "rejected"
  | "needs_regeneration"

export interface EvidenceLocation {
  path?: string
  paragraph_index?: number
  section?: string
  page?: number
  timestamp_seconds?: number
  byte_start?: number
  byte_end?: number
}

export interface Evidence {
  id: EvidenceId
  source_id: SourceId
  type: EvidenceType
  text?: string
  asset_path?: string
  location: EvidenceLocation
  verification_status: VerificationStatus
  created_at: string
}

export interface Chunk {
  id: ChunkId
  source_id: SourceId
  evidence_ids: EvidenceId[]
  text: string
  token_count?: number
  embedding_model?: string
  created_at: string
}
