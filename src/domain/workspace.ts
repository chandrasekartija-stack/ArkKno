import type { DomainId } from "./ids"

export type WorkspaceId = DomainId<"workspace">

export type PrivacyMode = "local_only" | "allow_cloud_models" | "allow_network"

export interface WorkspacePaths {
  root: string
  raw: string
  rawSources: string
  rawAssets: string
  wiki: string
  metadata: string
}

export interface WorkspaceManifest {
  workspace_id: WorkspaceId
  schema_version: number
  created_at: string
  updated_at: string
  app_version: string
  paths: WorkspacePaths
  privacy: {
    mode: PrivacyMode
  }
  features: Record<string, boolean>
  migration_log: WorkspaceMigrationLogEntry[]
}

export interface WorkspaceMigrationLogEntry {
  id: string
  applied_at: string
  from_version?: number
  to_version: number
  notes?: string
}

export interface Workspace {
  id: WorkspaceId
  rootPath: string
  manifest?: WorkspaceManifest
}
