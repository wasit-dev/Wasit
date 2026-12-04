"use client"

import { useEffect, useMemo, useState } from "react"
import BranchedMenu from "@/components/ui/BranchedMenu"

export type OutlineEntry = { id: string; label: string }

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
    () => [{ label: "Outline", children: entries.map((e) => ({ value: e.id, label: e.label })) }],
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
      width={230}
      rowHeight={34}
      fontSize={14}
    />
  )
}
