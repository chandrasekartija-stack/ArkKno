import type { DomainId } from "./ids"

export type ReviewItemId = DomainId<"review_item">

export type ReviewStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "needs_regeneration"
  | "resolved"

export type ReviewSubjectType =
  | "summary"
  | "label"
  | "entity"
  | "relation"
  | "chunk"
  | "research_output"
  | "wiki_page"

export interface ReviewItem {
  id: ReviewItemId
  subject_type: ReviewSubjectType
  subject_id: string
  status: ReviewStatus
  title: string
  description?: string
  created_at: string
  updated_at: string
}
