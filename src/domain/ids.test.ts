import { describe, expect, it } from "vitest"
import {
  DOMAIN_ID_PREFIXES,
  createDomainId,
  isDomainId,
  parseDomainId,
} from "./ids"

describe("domain IDs", () => {
  it("creates IDs with the requested target concept prefix", () => {
    expect(createDomainId("source", "abc123")).toBe("source_abc123")
    expect(createDomainId("evidence", "para-7")).toBe("evidence_para-7")
  })

  it("rejects unknown prefixes and empty suffixes", () => {
    expect(isDomainId("source_abc123", "source")).toBe(true)
    expect(isDomainId("evidence_abc123", "source")).toBe(false)
    expect(isDomainId("source_", "source")).toBe(false)
    expect(isDomainId("other_abc123")).toBe(false)
  })

  it("parses known IDs into prefix and suffix", () => {
    expect(parseDomainId("chunk_intro-001")).toEqual({
      prefix: "chunk",
      suffix: "intro-001",
    })
    expect(parseDomainId("not-valid")).toBeNull()
  })

  it("contains every first-phase target concept prefix", () => {
    expect(DOMAIN_ID_PREFIXES).toEqual([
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
    ])
  })
})
