/**
 * Content of /hackathon. Everything here is edited by hand and reviewed by
 * Najmi before it is merged: the page renders only what this file holds.
 *
 * Showcase entries come from the submission form (Tally). Submission text is
 * untrusted: it is rendered as plain text only, and a link is shown only if
 * it passes `safeHttpsUrl`. An entry is added to SHOWCASE after the owner
 * has read it, checked that the submitter ticked the public-showcase
 * consent, and (for a "verified" badge) read the transaction on the chain.
 */

export const HACKATHON = {
  name: "Wasit mini agent hackathon",
  /** ISO dates once decided. null renders "to be announced". */
  starts: null as string | null,
  ends: null as string | null,
  /** The Tally form link. null disables the Submit button ("Opens soon"). */
  formUrl: null as string | null,
}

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

export const SHOWCASE: ShowcaseEntry[] = []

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
