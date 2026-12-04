"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import "./EcosystemMenu.css"

const X_URL = "https://x.com/wasithq"

const ITEMS = [
  {
    label: "Community",
    text: "Connect with builders and contributors.",
    href: X_URL,
    external: true,
    icon: (
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    ),
  },
  {
    label: "Hackathons",
    text: "Explore builder programs and competitions.",
    href: "/hackathon",
    external: false,
    icon: (
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2z" />
    ),
  },
] as const

/**
 * The "Ecosystem" entry of the landing navbar: a button that opens a small
 * panel with Community and Hackathons. Opens on click, hover and keyboard;
 * closes on Escape, a click outside, or leaving it.
 */
export function EcosystemMenu() {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div
      ref={root}
      className="lp-eco"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="lp-eco-btn"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
      >
        Ecosystem
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul className="lp-eco-panel">
          {ITEMS.map((item) => {
            const body = (
              <>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {item.icon}
                </svg>
                <span>
                  <strong>{item.label}</strong>
                  <small>{item.text}</small>
                </span>
              </>
            )
            return (
              <li key={item.label}>
                {item.external ? (
                  <a href={item.href} target="_blank" rel="noreferrer noopener" onClick={() => setOpen(false)}>{body}</a>
                ) : (
                  <Link href={item.href} onClick={() => setOpen(false)}>{body}</Link>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
