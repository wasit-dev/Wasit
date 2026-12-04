"use client"

import { useEffect, useMemo, useState, type ReactNode } from "react"
import BranchedMenu from "@/components/ui/BranchedMenu"

export type OutlineEntry = { id: string; label: string }

const svg = (children: ReactNode) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

const ICONS: Record<string, ReactNode> = {
  // Details
  overview: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>),
  "submission-requirements": svg(<><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9zM9 13l2 2 4-4" /></>),
  rules: svg(<><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /></>),
  prizes: svg(<><path d="M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8 21h8M10 17h4" /></>),
  "key-dates": svg(<><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4M16 3v4M4 11h16" /></>),
  tracks: svg(<><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></>),
  "hackathon-support": svg(<><path d="M5 5h14v10H10l-5 4z" /></>),
  // Ideas
  "starter-very-buildable": svg(<><path d="M12 3c4 2 6 6 5 11l-5 4-5-4c-1-5 1-9 5-11zM9 18l-2 3M15 18l2 3" /><circle cx="12" cy="10" r="1.6" /></>),
  "intermediate-a-fuller-project": svg(<><path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" /></>),
  "ambitious-more-moving-parts": svg(<><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></>),
  // Resources
  "start-here": svg(<><path d="M5 4v17M5 5h12l-2 4 2 4H5" /></>),
  "x402-and-mpp-on-stellar": svg(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>),
  "stellar-mcp-and-ai-tooling": svg(<><rect x="5" y="7" width="14" height="11" rx="3" /><path d="M12 7V4M9 12h.01M15 12h.01M9 21h6" /></>),
  "stellar-ecosystem": svg(<><path d="M5 5a2 2 0 012-2h12v16H7a2 2 0 00-2 2zM5 19V5M9 7h6" /></>),
  "wasit-tools-and-references": svg(<><path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" /></>),
}
const FALLBACK = svg(<><path d="M7 3h7l5 5v13H7zM14 3v5h5" /></>)

/**
 * The outline of a tab: one branch ("Outline") whose children are the tab's sections.
 * The highlighted section follows the scroll position; a click scrolls to it.
 * The entries come from the page's own data, so the outline cannot drift from the content.
 */
export function OutlineMenu({ entries }: { entries: OutlineEntry[] }) {
  const [spy, setSpy] = useState<string | null>(null)
  const active = spy ?? entries[0]?.id ?? ""

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      // The last section whose heading has passed the line just under the sticky bar.
      let current = entries[0]?.id ?? null
      for (const e of entries) {
        const el = document.getElementById(e.id)
        if (el && el.getBoundingClientRect().top <= 170) current = e.id
      }
      setSpy(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [entries])

  const items = useMemo(
    () => [{ label: "Outline", children: entries.map((e) => ({ value: e.id, label: e.label, icon: ICONS[e.id] ?? FALLBACK })) }],
    [entries],
  )

  return (
    <BranchedMenu
      items={items}
      defaultOpen={0}
      active={active}
      onSelect={(id) => {
        setSpy(id)
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
      }}
      color="var(--fg)"
      accentColor="#2a8dff"
      lineColor="color-mix(in srgb, var(--fg) 22%, transparent)"
      width={290}
      rowHeight={34}
      fontSize={14}
    />
  )
}
