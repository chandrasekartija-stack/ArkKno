import type { DomainId } from "./ids"
import type { EvidenceId } from "./evidence"

export type EntityId = DomainId<"entity">
export type RelationId = DomainId<"relation">

export type EntityKind =
  | "person"
  | "organization"
  | "product"
  | "concept"
  | "event"
  | "place"
  | "claim"
  | "other"

export interface Entity {
  id: EntityId
  kind: EntityKind
  name: string
  aliases: string[]
  evidence_ids: EvidenceId[]
  review_status: "pending" | "approved" | "rejected" | "needs_regeneration"
}

export interface Relation {
  id: RelationId
  from_entity_id: EntityId
  to_entity_id: EntityId
  label: string
  evidence_ids: EvidenceId[]
  review_status: "pending" | "approved" | "rejected" | "needs_regeneration"
}
