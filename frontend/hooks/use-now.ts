import { useSyncExternalStore } from "react"

const MINUTE = 60_000

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, MINUTE)
  return () => clearInterval(id)
}

/**
 * The visitor's clock, to the minute, or null while the page is being
 * rendered on the server and during hydration. A page built days ago can
 * then still work out "live" or "ended" from today's date, with the first
 * paint matching the server's.
 */
export function useNow(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / MINUTE) * MINUTE,
    () => null,
  )
}
