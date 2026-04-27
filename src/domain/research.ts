import type { DomainId } from "./ids"
import type { CitationId } from "./model"
import type { SourceId } from "./source"

export type ProjectId = DomainId<"project">
export type SourcePackId = DomainId<"source_pack">
export type ResearchRunId = DomainId<"research_run">

export interface Project {
  id: ProjectId
  name: string
  description?: string
  source_pack_ids: SourcePackId[]
  created_at: string
  updated_at: string
}

export interface SourcePack {
  id: SourcePackId
  name: string
  source_ids: SourceId[]
  created_at: string
  updated_at: string
}

export type ResearchRunStatus =
  | "planned"
  | "running"
  | "waiting_for_review"
  | "completed"
  | "failed"

export interface ResearchRunStep {
  id: string
  question: string
  notes: string[]
  citation_ids: CitationId[]
  status: ResearchRunStatus
}

export interface ResearchRun {
  id: ResearchRunId
  goal: string
  plan: string[]
  source_pack_id?: SourcePackId
  sub_questions: string[]
  steps: ResearchRunStep[]
  report_path?: string
  status: ResearchRunStatus
  created_at: string
  updated_at: string
}
