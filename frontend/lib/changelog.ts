import { readRepoDoc } from "./content"

export type Release = {
  version: string
  date: string
  prerelease: boolean
  /** "beta" for a pre-release, "stable" for a release. */
  kind: "beta" | "stable"
  /** The date as "November 30, 2026". */
  dateLabel: string
  /** Markdown body of the release, exactly as written in CHANGELOG.md. */
  body: string
  npmUrl: string
  /** Only versions from 0.4.0 on have a `v<version>` git tag. */
  tagUrl: string | null
}

const REPO = "https://github.com/wasit-dev/wasit"

/** `## [0.7.0] — 2026-10-08` or `## [0.8.0-beta.3] - 2026-11-30`. Other `##` headings are skipped. */
const RELEASE_HEADING = /^\[([^\]]+)\]\s+[-—]\s+(\d{4}-\d{2}-\d{2})\s*$/

function hasTag(version: string): boolean {
  const [major, minor] = version.split(/[.-]/).map(Number)
  return major > 0 || minor >= 4
}

/**
 * Reads CHANGELOG.md from the repo root, the same file GitHub shows, so the
 * page cannot drift from it. Only entries headed by a version and a date
 * become releases; the order of the file (newest first) is kept.
 */
export function readReleases(): Release[] {
  const source = readRepoDoc("CHANGELOG.md")
  const releases: Release[] = []
  for (const chunk of source.split(/^## /m).slice(1)) {
    const newline = chunk.indexOf("\n")
    const heading = (newline === -1 ? chunk : chunk.slice(0, newline)).trim()
    const match = RELEASE_HEADING.exec(heading)
    if (!match) continue
    const [, version, date] = match
    releases.push({
      version,
      date,
      prerelease: version.includes("-"),
      kind: version.includes("-") ? "beta" : "stable",
      dateLabel: new Date(date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }),
      body: newline === -1 ? "" : chunk.slice(newline + 1).trim(),
      npmUrl: `https://www.npmjs.com/package/@wasit-dev/cli/v/${version}`,
      tagUrl: hasTag(version) ? `${REPO}/releases/tag/v${version}` : null,
    })
  }
  return releases
}
