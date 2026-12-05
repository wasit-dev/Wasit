"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { GITHUB_URL, TELEGRAM_PATH, TELEGRAM_URL, X_URL } from "@/lib/social"
import "./EcosystemMenu.css"

const ITEMS = [
  {
    label: "Hackathons",
    text: "Explore builder challenges, competitions, and opportunities.",
    href: "/hackathon",
    external: false,
  },
  {
    label: "Community",
    text: "Connect with builders and contributors across the ecosystem.",
    href: "/community",
    external: false,
  },
] as const

/**
 * The "Ecosystem" entry of the landing navbar: a button that opens a compact,
 * full-width panel under the bar with Hackathons and Community and the social
 * links. Opens on click, hover and keyboard; closes on Escape, a click
 * outside, or leaving it.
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
      {open && <span aria-hidden="true" className="lp-eco-backdrop" />}
      {open && (
        <div className="lp-eco-panel lp-pad">
          <p className="lp-eco-kicker">Ecosystem</p>
          <ul className="lp-eco-list">
            {ITEMS.map((item) => {
              const body = (
                <>
                  <strong>
                    {item.label}
                    <svg className="lp-eco-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                  </strong>
                  <small>{item.text}</small>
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
          <div className="lp-eco-follow">
            <span>Follow us:</span>
            <a href={TELEGRAM_URL} aria-label="Telegram" target="_blank" rel="noreferrer noopener">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={TELEGRAM_PATH} /></svg>
            </a>
            <a href={GITHUB_URL} aria-label="GitHub" target="_blank" rel="noreferrer noopener">
              <svg width="24" height="24" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" /></svg>
            </a>
            <a href={X_URL} aria-label="X" target="_blank" rel="noreferrer noopener">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
