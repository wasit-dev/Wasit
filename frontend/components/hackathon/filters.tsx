"use client"

import { useState } from "react"

/** Collapsible filter group and check box row, shared by the hackathon and community lists. */
export function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="hk-group">
      <button type="button" className="hk-group-head" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>{title}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={open ? "is-open" : ""}>
          <path d="m18 15-6-6-6 6" />
        </svg>
      </button>
      {open && <div className="hk-group-body">{children}</div>}
    </div>
  )
}

export function Check({ label, count, checked, onChange }: { label: string; count: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="hk-check">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="hk-box" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5L20 7" /></svg>
      </span>
      <span className="hk-check-label">{label}</span>
      <em>({count})</em>
    </label>
  )
}
