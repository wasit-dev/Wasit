"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

/**
 * The navbar wrapper of the pages that are not the landing page: it slides out of
 * view while the page scrolls down and slides back in as soon as it scrolls up.
 * It stays put near the top of the page, while the pointer or the keyboard focus
 * is inside it (so the Ecosystem menu stays reachable), and a small scroll jitter
 * is ignored. The motion is a CSS transition (components/landing/SiteNav.css).
 */
export function HideOnScroll({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let last = window.scrollY
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      const delta = y - last
      if (y < 80) {
        setHidden(false)
        last = y
      } else if (Math.abs(delta) > 8) {
        const inside = ref.current?.matches(":hover, :focus-within") ?? false
        setHidden(delta > 0 && !inside)
        last = y
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={ref} className={`lp lp-navwrap${hidden ? " is-hidden" : ""}`}>
      {children}
    </div>
  )
}
