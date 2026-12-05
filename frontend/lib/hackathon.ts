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
  /** GitHub usernames of the builders, from the form. Shown only with the consent box ticked. */
  members?: string[]
}

export type Track = { name: string; description: string }
export type Winner = { place: string; project: string; team: string }
export type Faq = { q: string; a: string }
export type IdeaGroup = { group: string; items: { title: string; text: string }[] }
export type ResourceGroup = { group: string; intro?: string; links: { label: string; href: string; note: string }[] }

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
  /** Shown in the facts panel. null renders "To be announced"; never typed in before the owner decides it. */
  prizePool: string | null
  platform: string | null
  /** The technologies the hackathon is about. */
  tech: string[]
  /** What a submission must contain. Shown on the Details tab. */
  steps: string[]
  rules: string[]
  /** Empty until the owner has decided them; the page then says "to be announced". */
  tracks: Track[]
  winners: Winner[]
  faq: Faq[]
  /** Project ideas, grouped by how big they are. Shown on the Ideas tab. */
  ideas: IdeaGroup[]
  /** Links for builders. Shown on the Resources tab. */
  resources: ResourceGroup[]
  /** The Tally form link. null disables the Submit button ("Opens soon"). */
  formUrl: string | null
  showcase: ShowcaseEntry[]
  /**
   * Only a listed event appears on the site: in the list, as a page, and in search.
   * Set it to true when the owner has decided the event and announces it.
   */
  listed: boolean
}

const ALL_HACKATHONS: Hackathon[] = [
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
    prizePool: null,
    platform: null,
    tech: ["x402", "MPP"],
    steps: [
      "Build your project and keep the repository public.",
      "Run Wasit against a service you own and keep the run’s result.",
      "Fill in the form with your repository, a demo link, and the transaction hash from your run.",
      "Tick the box that lets us show your project on this page.",
    ],
    rules: [
      "Test networks only. No real funds.",
      "Run Wasit only against a service you operate, or the Wasit example service. Never against someone else’s service without their written permission.",
      "Only projects whose owners ticked the showcase box appear on this page.",
    ],
    tracks: [],
    winners: [],
    faq: [],
    ideas: [
      {
        group: "Starter: very buildable",
        items: [
          { title: "A paid endpoint", text: "Put one small API route behind x402 so a client pays for each call, then run Wasit against it and keep the result." },
          { title: "An agent that pays", text: "A script or an agent that pays for one call to a paid endpoint and prints what it paid and what it got back." },
        ],
      },
      {
        group: "Intermediate: a fuller project",
        items: [
          { title: "A service that charges per request over MPP", text: "A service that bills an agent for each request over MPP, with a check you can re-run." },
          { title: "A paid tool for agents", text: "A tool an agent can call that costs money per use, and a client that decides when it is worth paying." },
        ],
      },
      {
        group: "Ambitious: more moving parts",
        items: [
          { title: "A marketplace of paid endpoints", text: "Several services that sell to agents, and one agent that picks between them by price and result." },
        ],
      },
    ],
    resources: [
      {
        group: "Start here",
        intro: "Start with these resources to understand Wasit and how to use it during the hackathon.",
        links: [
          { label: "Wasit documentation", href: "/docs/overview/wasit", note: "What Wasit verifies and how a verification run works." },
          { label: "Command line guide", href: "/docs/cli/overview", note: "Run Wasit from your terminal." },
          { label: "MCP server guide", href: "/docs/mcp/overview", note: "Let an AI agent run Wasit." },
        ],
      },
      {
        group: "x402 and MPP on Stellar",
        intro: "Learn the payment protocols at the center of this hackathon.",
        links: [
          { label: "x402 on Stellar", href: "https://developers.stellar.org/docs/build/agentic-payments/x402", note: "Stellar's developer documentation for x402." },
          { label: "MPP on Stellar", href: "https://developers.stellar.org/docs/build/agentic-payments/mpp", note: "Stellar's developer documentation for MPP." },
          { label: "Agentic payments", href: "https://developers.stellar.org/docs/build/agentic-payments", note: "An overview of agentic payments on Stellar." },
        ],
      },
      {
        group: "Stellar MCP and AI tooling",
        intro: "Explore tools and integrations for building with AI agents.",
        links: [
          { label: "Stellar Raven", href: "https://raven.stellar.org/", note: "Stellar's MCP server for AI agents." },
          { label: "Raven documentation", href: "https://raven.stellar.org/docs", note: "Learn how to connect Raven to your agent." },
          { label: "Raven source code", href: "https://github.com/stellar-experimental/stellar-raven", note: "Explore the implementation on GitHub." },
          { label: "Building with AI", href: "https://developers.stellar.org/docs/build/building-with-ai", note: "Stellar's guide to AI-assisted development." },
        ],
      },
      {
        group: "Stellar ecosystem",
        intro: "Explore the Stellar network and its developer resources.",
        links: [
          { label: "Stellar developer docs", href: "https://developers.stellar.org/docs", note: "Documentation for building on Stellar." },
          { label: "stellar.org", href: "https://stellar.org", note: "Learn more about the Stellar network." },
        ],
      },
      {
        group: "Wasit tools and references",
        intro: "Resources for understanding, using, and contributing to Wasit.",
        links: [
          { label: "Security policy", href: "/docs/security/overview", note: "How keys are handled and which services you may test." },
          { label: "Changelog", href: "/changelog", note: "Explore changes and improvements across Wasit releases." },
          { label: "Wasit on GitHub", href: "https://github.com/wasit-dev/wasit", note: "Source code, issues, and contributions." },
          { label: "@wasit-dev/cli on npm", href: "https://www.npmjs.com/package/@wasit-dev/cli", note: "Explore the Wasit command line package." },
        ],
      },
    ],
    formUrl: null,
    showcase: [],
    listed: false,
  },
]

/** What the site shows: the events the owner has listed. */
export const HACKATHONS: Hackathon[] = ALL_HACKATHONS.filter((h) => h.listed)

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

/** A GitHub username as GitHub allows it: letters, digits and single hyphens, up to 39 characters. */
export function githubProfileUrl(user: string): string | null {
  return /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/.test(user) ? `https://github.com/${user}` : null
}
