"use client"

import { useNow } from "@/hooks/use-now"
import { STATUS_LABEL, hackathonStatus, type Hackathon, type HackathonStatus } from "@/lib/hackathon"

/**
 * The status pill. The server renders `initial` (worked out at build time) so
 * the first paint matches; once mounted, the browser works the status out
 * again from the visitor's clock, so a page built yesterday still says
 * "Ended" today.
 */
export function StatusBadge({ hackathon, initial }: { hackathon: Pick<Hackathon, "starts" | "ends">; initial: HackathonStatus }) {
  const now = useNow()
  const status = now === null ? initial : hackathonStatus(hackathon, now)
  return (
    <span className={`hk-badge is-${status}`}>
      <i aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  )
}
