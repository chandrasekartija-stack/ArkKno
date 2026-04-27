export const DOMAIN_ID_PREFIXES = [
  "workspace",
  "source_draft",
  "source",
  "evidence",
  "chunk",
  "wiki_page",
  "entity",
  "relation",
  "project",
  "source_pack",
  "research_run",
  "review_item",
  "job",
  "citation",
  "model_task",
] as const

export type DomainIdPrefix = (typeof DOMAIN_ID_PREFIXES)[number]

export type DomainId<TPrefix extends DomainIdPrefix = DomainIdPrefix> =
  `${TPrefix}_${string}`

export function createDomainId<TPrefix extends DomainIdPrefix>(
  prefix: TPrefix,
  suffix: string,
): DomainId<TPrefix> {
  const normalizedSuffix = suffix.trim()
  if (normalizedSuffix.length === 0) {
    throw new Error("Domain ID suffix cannot be empty")
  }

  return `${prefix}_${normalizedSuffix}` as DomainId<TPrefix>
}

export function isDomainId<TPrefix extends DomainIdPrefix>(
  value: string,
  expectedPrefix?: TPrefix,
): value is DomainId<TPrefix> {
  const parsed = parseDomainId(value)
  if (!parsed) {
    return false
  }

  return expectedPrefix ? parsed.prefix === expectedPrefix : true
}

export function parseDomainId(
  value: string,
): { prefix: DomainIdPrefix; suffix: string } | null {
  const prefix = DOMAIN_ID_PREFIXES.find((candidate) =>
    value.startsWith(`${candidate}_`),
  )
  if (!prefix) {
    return null
  }

  const suffix = value.slice(prefix.length + 1)
  if (suffix.length === 0) {
    return null
  }

  return { prefix, suffix }
}
