"use client"

import { useEffect, useMemo, useRef, useState, type ForwardRefExoticComponent, type RefAttributes } from "react"
import BranchedMenu from "@/components/ui/BranchedMenu"
import { BlocksIcon } from "@/components/icons/blocks"
import { BookTextIcon } from "@/components/icons/book-text"
import { BotIcon } from "@/components/icons/bot"
import { CalendarCheckIcon } from "@/components/icons/calendar-check"
import { ClipboardCheckIcon } from "@/components/icons/clipboard-check"
import { EarthIcon } from "@/components/icons/earth"
import { FileTextIcon } from "@/components/icons/file-text"
import { HandCoinsIcon } from "@/components/icons/hand-coins"
import { LayersIcon } from "@/components/icons/layers"
import { MessageCircleIcon } from "@/components/icons/message-circle"
import { RocketIcon } from "@/components/icons/rocket"
import { RouteIcon } from "@/components/icons/route"
import { ShieldCheckIcon } from "@/components/icons/shield-check"
import { SparklesIcon } from "@/components/icons/sparkles"
import { TerminalIcon } from "@/components/icons/terminal"

export type OutlineEntry = { id: string; label: string }

type IconHandle = { startAnimation: () => void; stopAnimation: () => void }
type IconComponent = ForwardRefExoticComponent<{ size?: number } & RefAttributes<IconHandle>>

/** Lucide Animated icons, one per section id. The ones with no id here use FALLBACK. */
const ICONS: Record<string, IconComponent> = {
  // Details
  overview: FileTextIcon,
  "submission-requirements": ClipboardCheckIcon,
  rules: ShieldCheckIcon,
  prizes: HandCoinsIcon,
  "key-dates": CalendarCheckIcon,
  tracks: RouteIcon,
  "hackathon-support": MessageCircleIcon,
  // Ideas
  "starter-very-buildable": RocketIcon,
  "intermediate-a-fuller-project": LayersIcon,
  "ambitious-more-moving-parts": SparklesIcon,
  // Resources
  "start-here": BookTextIcon,
  "x402-and-mpp-on-stellar": EarthIcon,
  "stellar-mcp-and-ai-tooling": BotIcon,
  "stellar-ecosystem": BlocksIcon,
  "wasit-tools-and-references": TerminalIcon,
}
const FALLBACK: IconComponent = FileTextIcon

/**
 * The outline of a tab: one branch ("Outline") whose children are the tab's sections.
 * The highlighted section follows the scroll position; a click scrolls to it.
 * The entries come from the page's own data, so the outline cannot drift from the content.
 */
export function OutlineMenu({ entries }: { entries: OutlineEntry[] }) {
  const [spy, setSpy] = useState<string | null>(null)
  const active = spy ?? entries[0]?.id ?? ""
  const handles = useRef<Record<string, IconHandle | null>>({})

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
    () => [
      {
        label: "Outline",
        children: entries.map((e) => {
          const Icon = ICONS[e.id] ?? FALLBACK
          return {
            value: e.id,
            label: e.label,
            icon: <Icon size={16} ref={(h: IconHandle | null) => { handles.current[e.id] = h }} />,
          }
        }),
      },
    ],
    [entries],
  )

  return (
    <BranchedMenu
      items={items}
      defaultOpen={0}
      active={active}
      onItemHover={(id, on) => (on ? handles.current[id]?.startAnimation() : handles.current[id]?.stopAnimation())}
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
