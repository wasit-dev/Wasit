"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

/**
 * The navbar of the landing page. At the top it stays see-through over the hero; once the page
 * has scrolled it gets a solid bar, slides out of view while scrolling down and slides back in on
 * scrolling up, like HideOnScroll on the other pages. It stays while the pointer or keyboard focus
 * is inside it (so the Ecosystem menu is reachable) and small scroll jitter is ignored.
 * The motion is a CSS transition (.lp-navhome in app/landing.css).
 */
export function HomeNav({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let last = window.scrollY
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      const delta = y - last
      setScrolled(y > 8)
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
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={ref} className={`lp-navhome${hidden ? " is-hidden" : ""}${scrolled ? " is-scrolled" : ""}`}>
      {children}
    </div>
  )
}
