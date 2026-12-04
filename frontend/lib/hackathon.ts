/**
 * Content of /hackathon. Everything here is edited by hand and reviewed by
 * Najmi before it is merged: the pages render only what this file holds.
 *
 * Showcase entries come from each hackathon's submission form (Tally).
 * Submission text is untrusted: it is rendered as plain text only, and a link
 * is shown only if it passes `safeHttpsUrl`. An entry is added to a
 * hackathon's `showcase` after the owner has read it, checked that the
 * submitter ticked the public-showcase consent, and (for a "verified" badge)
 * read the transaction on the chain.
 *
 * A hackathon's status (live, coming soon, ended) is never typed in: code
 * works it out from its dates.
 */

export type ShowcaseEntry = {
  name: string
  team: string
  /** One sentence, plain text. */
  summary: string
  repoUrl: string
  demoUrl?: string
  network: "testnet"
  /** Hash of a payment the project's Wasit run settled on a test network. */
  txHash?: string
  /** True only after the transaction was read from the chain by the owner. */
  verified?: boolean
}

export type Hackathon = {
  slug: string
  name: string
  /** Who runs it, shown on the card. */
  host: string
  /** One short line shown on the card in the list. */
  tagline: string
  /** One or two plain sentences for the event page. */
  summary: string
  /** ISO dates (YYYY-MM-DD) once decided. null renders "Dates to be announced". */
  starts: string | null
  ends: string | null
  tags: string[]
  /** The Tally form link. null disables the Submit button ("Opens soon"). */
  formUrl: string | null
  showcase: ShowcaseEntry[]
}

export const HACKATHONS: Hackathon[] = [
  {
    slug: "mini-agent-hackathon",
    name: "Wasit mini agent hackathon",
    host: "Wasit Labs",
    tagline: "Build an agent or service using x402 and MPP, then verify it with Wasit.",
    summary:
      "Build an agent or a service that pays or gets paid over x402 or MPP, then check it with Wasit. Everything runs on test networks.",
    starts: null,
    ends: null,
    tags: ["x402", "MPP", "Agents"],
    formUrl: null,
    showcase: [],
  },
]

export type HackathonStatus = "live" | "upcoming" | "ended"

export const STATUS_LABEL: Record<HackathonStatus, string> = {
  live: "Live",
  upcoming: "Coming soon",
  ended: "Ended",
}

const DAY = 86_400_000
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

/**
 * Live between its two dates, coming soon before, ended after. The end date
 * counts through its whole day. With no dates (or an unreadable one) it is
 * "coming soon".
 */
export function hackathonStatus(
  h: Pick<Hackathon, "starts" | "ends">,
  now: number,
): HackathonStatus {
  if (!h.starts || !h.ends) return "upcoming"
  const start = Date.parse(h.starts)
  let end = Date.parse(h.ends)
  if (Number.isNaN(start) || Number.isNaN(end)) return "upcoming"
  if (DATE_ONLY.test(h.ends)) end += DAY
  if (now < start) return "upcoming"
  if (now >= end) return "ended"
  return "live"
}

/** The status as of when the page is built; the browser recomputes it from its own clock (hooks/use-now.ts). */
export function statusAtBuild(h: Pick<Hackathon, "starts" | "ends">): HackathonStatus {
  return hackathonStatus(h, Date.now())
}

export function formatDateRange(starts: string | null, ends: string | null): string {
  if (!starts || !ends) return "Dates to be announced"
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }
  const fmt = (v: string) => new Date(v).toLocaleDateString("en-GB", opts)
  return `${fmt(starts)} to ${fmt(ends)}`
}

export function findHackathon(slug: string): Hackathon | undefined {
  return HACKATHONS.find((h) => h.slug === slug)
}

/** Returns the URL if it is a plain https URL, otherwise null. */
export function safeHttpsUrl(value: string | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === "https:" ? url.toString() : null
  } catch {
    return null
  }
}

/** Stellar testnet explorer link for a transaction hash, or null if it is not 64 hex characters. */
export function stellarTestnetTxUrl(hash: string | undefined): string | null {
  return hash && /^[0-9a-fA-F]{64}$/.test(hash) ? `https://stellar.expert/explorer/testnet/tx/${hash}` : null
}
