"use client"

import { useEffect, useRef, useState } from "react"

/**
 * "Copy page" with a small menu, at the top of every docs page: copy the page
 * as Markdown (for pasting into an LLM) or open it as plain text. The Markdown
 * comes from /docs-md/<slug>, fetched on click, so the page does not ship its
 * source twice.
 */
export function DocsPageActions({ slug }: { slug: string[] }) {
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<"idle" | "copying" | "copied" | "failed">("idle")
  const box = useRef<HTMLDivElement>(null)
  const mdHref = `/docs-md/${slug.join("/")}`

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  async function copy() {
    if (state === "copying") return
    setOpen(false)
    setState("copying")
    // "Copying..." shows for one second at least, even when the copy is instant.
    const minimum = new Promise((r) => setTimeout(r, 1000))
    let next: "copied" | "failed" = "copied"
    try {
      const res = await fetch(mdHref)
      if (!res.ok) throw new Error(String(res.status))
      await navigator.clipboard.writeText(await res.text())
    } catch {
      next = "failed"
    }
    await minimum
    setState(next)
    setTimeout(() => setState("idle"), 1800)
  }

  const label = state === "copying" ? "Copying..." : state === "copied" ? "Copied" : state === "failed" ? "Could not copy" : "Copy page"

  return (
    <div className="dx-pa" ref={box}>
      <div className="dx-pa-bar">
        <button type="button" className="dx-pa-main" onClick={copy} aria-live="polite">
          {state === "copied" ? <CheckIcon /> : state === "copying" ? <Spinner /> : <CopyIcon />}
          <span>{label}</span>
        </button>
        <button type="button" className="dx-pa-chev" aria-label="More page actions" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: open ? "rotate(180deg)" : undefined }}>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>
      {open && (
        <div className="dx-pa-menu" role="menu">
          <button type="button" role="menuitem" className="dx-pa-item" onClick={copy}>
            <span className="dx-pa-ico"><ClipboardIcon /></span>
            <span className="dx-pa-txt"><b>Copy page</b><small>Copy page as Markdown for LLMs</small></span>
          </button>
          <a role="menuitem" className="dx-pa-item" href={mdHref} target="_blank" rel="noreferrer noopener" onClick={() => setOpen(false)}>
            <span className="dx-pa-ico"><MarkdownIcon /></span>
            <span className="dx-pa-txt"><b>View as Markdown <ArrowUpRight /></b><small>View this page as plain text</small></span>
          </a>
        </div>
      )}
    </div>
  )
}

const S = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true }

function CopyIcon() {
  return (
    <svg {...S}><rect x="9" y="9" width="12" height="12" rx="2.5" /><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" /></svg>
  )
}
function Spinner() {
  return (
    <svg {...S} className="dx-pa-spin"><path d="M12 3a9 9 0 1 0 9 9" /></svg>
  )
}
function CheckIcon() {
  return (
    <svg {...S}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
  )
}
function ClipboardIcon() {
  return (
    <svg {...S}><rect x="6" y="4.5" width="12" height="16" rx="2.5" /><path d="M9.5 4.5V4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v.5" /></svg>
  )
}
function MarkdownIcon() {
  return (
    <svg {...S}><rect x="2.5" y="5.5" width="19" height="13" rx="2.5" /><path d="M6.5 15V9l2.5 3 2.5-3v6M16.5 9v6m0 0-2-2m2 2 2-2" /></svg>
  )
}
function ArrowUpRight() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "inline", marginLeft: 4, verticalAlign: "-1px", opacity: 0.6 }}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  )
}
