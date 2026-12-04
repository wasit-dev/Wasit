"use client"

import * as React from "react"
import type { CSSProperties } from "react"
import "./docs-toc.css"

type Heading = { id: string; text: string; level: 2 | 3 }
type Falloff = "linear" | "smooth" | "sharp"

const FALLOFF_CURVES: Record<Falloff, (p: number) => number> = {
  linear: (p) => p,
  smooth: (p) => p * p * (3 - 2 * p),
  sharp: (p) => p * p * p,
}

/**
 * The right-hand "on this page" rail — a Word-style table of contents
 * scoped to whatever page is currently rendered inside `contentSelector`.
 * Unlike the left sidebar (a fixed site map), this one is rebuilt from
 * the actual rendered h2/h3 elements every time the page changes, so it
 * can never drift from the content. Returns null on a page with no
 * subheadings — nothing to jump to. Used on every /docs page and on
 * /legal/terms and /legal/privacy.
 *
 * Visually this is Wasit's own take on reactbits.dev's "Line Sidebar"
 * (https://reactbits.dev/components/line-sidebar): a marker line beside
 * each item that grows and tints toward --accent as the pointer nears
 * it, all driven by one rAF loop (ported from that component) so color,
 * shift and scale animate through the same value instead of staggering
 * across separate CSS transitions. Rebuilt from scratch in plain CSS —
 * no Tailwind, no framer-motion — so the exact same component renders
 * identically under /docs (where Tailwind is loaded) and on plain-CSS
 * pages like /legal/terms and /legal/privacy. The scroll-spy (headings
 * scan + IntersectionObserver + click-to-jump) is this component's own
 * addition on top of reactbits' click-only original.
 */
export function DocsToc({
  contentSelector,
  className,
  tabs,
  marks,
  label = "On this page",
}: {
  contentSelector: string
  className?: string
  /** The small heading above the list. Defaults to "On this page". */
  label?: string
  /**
   * Optional mark per heading id (for example Beta or Stable on /changelog):
   * shown before the item's text, with a rule where the tone changes.
   */
  marks?: Record<string, { label: string; tone: string }>
  /**
   * For a page laid out as tabs (AI Integrations): the rail follows the URL
   * hash to the open tab and lists only that tab's headings.
   */
  tabs?: { id: string; text: string }[]
}) {
  const [headings, setHeadings] = React.useState<Heading[]>([])
  const [activeId, setActiveId] = React.useState<string | null>(null)
  // Tabs mode only: which tab is open (it follows the URL hash).
  const [tabId, setTabId] = React.useState<string | null>(null)

  const listRef = React.useRef<HTMLUListElement>(null)
  const itemRefs = React.useRef<(HTMLLIElement | null)[]>([])
  const targetsRef = React.useRef<number[]>([])
  const currentRef = React.useRef<number[]>([])
  const rafRef = React.useRef<number | null>(null)
  const lastRef = React.useRef(0)
  const activeIndexRef = React.useRef<number | null>(null)

  const falloff: Falloff = "smooth"
  const proximityRadius = 90
  const smoothing = 120

  // Single rAF loop that eases every item's --effect toward its target
  // using frame-rate independent exponential smoothing, so the pointer-
  // proximity glow and the active-item highlight animate through the
  // same continuously-updating value instead of staggering. Built once,
  // inside an effect (not during render — React 19's hooks lint forbids
  // writing a ref while rendering) as a locally-scoped named function so
  // it can recurse via requestAnimationFrame(runFrame) directly; nothing
  // it closes over (the refs, `smoothing`) ever changes, so it never
  // needs rebuilding.
  const runFrameRef = React.useRef<((now: number) => void) | null>(null)

  React.useEffect(() => {
    function runFrame(now: number) {
      const dt = Math.min((now - lastRef.current) / 1000, 0.05)
      lastRef.current = now
      const tau = Math.max(smoothing, 1) / 1000
      const k = 1 - Math.exp(-dt / tau)

      let moving = false
      const items = itemRefs.current
      for (let i = 0; i < items.length; i++) {
        const el = items[i]
        if (!el) continue
        const target = Math.max(targetsRef.current[i] || 0, activeIndexRef.current === i ? 1 : 0)
        const cur = currentRef.current[i] || 0
        const next = cur + (target - cur) * k
        const settled = Math.abs(target - next) < 0.0015
        const value = settled ? target : next
        currentRef.current[i] = value
        el.style.setProperty("--effect", value.toFixed(4))
        if (!settled) moving = true
      }

      rafRef.current = moving ? requestAnimationFrame(runFrame) : null
    }
    runFrameRef.current = runFrame
  }, [])

  const startLoop = React.useCallback(() => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    if (!runFrameRef.current) return
    lastRef.current = performance.now()
    rafRef.current = requestAnimationFrame(runFrameRef.current)
  }, [])

  // Tabs mode: follow the hash to know which tab is open.
  React.useEffect(() => {
    if (!tabs) return
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      setTabId(tabs.some((t) => t.id === id) ? id : tabs[0].id)
    }
    fromHash()
    window.addEventListener("hashchange", fromHash)
    return () => window.removeEventListener("hashchange", fromHash)
  }, [tabs])

  // The rail lists the headings of what is on screen: the page, or in tabs
  // mode only the open tab's panel (its h3 as items, its h4 as sub-items), so
  // each tab shows its own contents and a tab with none shows no rail.
  React.useEffect(() => {
    let root: Element | null
    let selector: string
    if (tabs) {
      if (!tabId) return
      root = document.getElementById(`panel-${tabId}`)
      selector = "h3, h4"
    } else {
      root = document.querySelector(contentSelector)
      selector = "h2, h3"
    }
    if (!root) return

    const top = tabs ? "H3" : "H2"
    const found: Heading[] = Array.from(root.querySelectorAll<HTMLHeadingElement>(selector))
      .filter((h) => h.id)
      .map((h) => ({ id: h.id, text: h.textContent ?? "", level: h.tagName === top ? 2 : 3 }))

    // react-hooks/set-state-in-effect false positive: `found` can only be
    // known by reading the DOM (the rendered headings), which doesn't exist
    // until after this component mounts — there is no render-time value to
    // derive it from, so this is exactly the "reading from the DOM"
    // exception the rule's own docs describe
    // (react.dev/reference/eslint-plugin-react-hooks/lints/set-state-in-effect).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHeadings(found)
    setActiveId(found[0]?.id ?? null)

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length > 0) setActiveId(visible[0].target.id)
      },
      { rootMargin: "-96px 0px -70% 0px", threshold: 0 }
    )
    found.forEach((h) => {
      const el = document.getElementById(h.id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [contentSelector, tabs, tabId])

  React.useEffect(() => {
    activeIndexRef.current = activeId ? headings.findIndex((h) => h.id === activeId) : null
    startLoop()
  }, [activeId, headings, startLoop])

  React.useEffect(
    () => () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    },
    []
  )

  const handlePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLUListElement>) => {
      const list = listRef.current
      if (!list) return
      const rect = list.getBoundingClientRect()
      const pointerY = e.clientY - rect.top
      const ease = FALLOFF_CURVES[falloff]
      const items = itemRefs.current
      for (let i = 0; i < items.length; i++) {
        const el = items[i]
        if (!el) continue
        const center = el.offsetTop + el.offsetHeight / 2
        const distance = Math.abs(pointerY - center)
        targetsRef.current[i] = ease(Math.max(0, 1 - distance / proximityRadius))
      }
      startLoop()
    },
    [startLoop]
  )

  const handlePointerLeave = React.useCallback(() => {
    targetsRef.current = targetsRef.current.map(() => 0)
    startLoop()
  }, [startLoop])

  const jumpTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
    if (tabs) return // inside a tab: scroll only, the hash keeps naming the tab
    history.replaceState(null, "", `#${id}`)
    setActiveId(id)
  }

  if (headings.length === 0) return null

  return (
    <nav
      aria-label={label}
      className={["line-toc", className].filter(Boolean).join(" ")}
      style={
        {
          "--accent-color": "var(--accent)",
          "--text-color": "var(--muted)",
          "--marker-color": "var(--border)",
        } as CSSProperties
      }
    >
      <div className="line-toc__label">{label}</div>
      <ul
        ref={listRef}
        className="line-toc__list"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {headings.map((h, i) => {
          const mark = marks?.[h.id]
          const prevMark = i > 0 ? marks?.[headings[i - 1].id] : undefined
          return (
            <React.Fragment key={h.id}>
              {mark && prevMark && prevMark.tone !== mark.tone && (
                <li aria-hidden="true" className="line-toc__rule" />
              )}
              <li
                ref={(el) => {
                  itemRefs.current[i] = el
                }}
                className={[
                  "line-toc__item",
                  h.level === 3 ? "line-toc__item--sub" : "",
                  mark ? "line-toc__item--marked" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-current={activeId === h.id ? "true" : undefined}
              >
                <span className="line-toc__marker" aria-hidden="true" />
                {mark && <span className={`line-toc__mark is-${mark.tone}`}>{mark.label}</span>}
                <a href={`#${h.id}`} onClick={jumpTo(h.id)} className="line-toc__link">
                  {h.text}
                </a>
              </li>
            </React.Fragment>
          )
        })}
      </ul>
    </nav>
  )
}
