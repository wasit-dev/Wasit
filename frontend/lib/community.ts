/**
 * Content of /community: workshops, meetups and gatherings around Wasit.
 * Edited by hand and reviewed by Najmi before it is merged; the page renders
 * only what this file holds. An event is listed only once it is real: it has
 * a date (or is marked "to be announced") and an owner-approved description.
 *
 * Whether an event is upcoming or past is never typed in: code works it out
 * from its date.
 */

export type CommunityKind = "Workshop" | "Meetup" | "Gathering"
export const COMMUNITY_KINDS: CommunityKind[] = ["Workshop", "Meetup", "Gathering"]

export type CommunityStatus = "upcoming" | "past"
export const COMMUNITY_STATUS_LABEL: Record<CommunityStatus, string> = { upcoming: "Upcoming", past: "Past" }

export type CommunityEvent = {
  slug: string
  name: string
  kind: CommunityKind
  /** Who runs it. */
  host: string
  /** One short line for the card. */
  tagline: string
  /** ISO date (YYYY-MM-DD). null renders "Date to be announced". */
  date: string | null
  /** A city, or "Online". null renders nothing. */
  place: string | null
  /** Page of the event (sign-up or recap). Shown only if it is a valid https link. */
  url: string | null
}

/** Empty until the owner decides which events to list. */
export const COMMUNITY_EVENTS: CommunityEvent[] = []

/** Upcoming through the whole day of the event; an event without a date counts as upcoming. */
export function communityStatus(e: CommunityEvent, now: number): CommunityStatus {
  if (!e.date) return "upcoming"
  const end = Date.parse(e.date)
  return Number.isNaN(end) || now < end + 86_400_000 ? "upcoming" : "past"
}

/** Same value on the server render, for pages built ahead of time. */
export function communityStatusAtBuild(e: CommunityEvent): CommunityStatus {
  return communityStatus(e, Date.now())
}

export function formatEventDate(date: string | null): string {
  if (!date) return "Date to be announced"
  const t = Date.parse(date)
  if (Number.isNaN(t)) return "Date to be announced"
  return new Date(t).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
}
