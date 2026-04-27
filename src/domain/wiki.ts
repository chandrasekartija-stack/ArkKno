import type { DomainId } from "./ids"
import type { CitationId } from "./model"

export type WikiPageId = DomainId<"wiki_page">

export type WikiPageKind =
  | "entity"
  | "concept"
  | "source"
  | "query"
  | "comparison"
  | "synthesis"
  | "note"

export interface WikiPage {
  id: WikiPageId
  kind: WikiPageKind
  title: string
  path: string
  source_paths: string[]
  citation_ids: CitationId[]
  updated_at: string
}
