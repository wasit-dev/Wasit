"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useNow } from "@/hooks/use-now"
import {
  STATUS_LABEL,
  formatDateRange,
  hackathonStatus,
  type Hackathon,
  type HackathonStatus,
} from "@/lib/hackathon"

type Filter = "all" | HackathonStatus
type Item = Hackathon & { initialStatus: HackathonStatus }

const FILTERS: Filter[] = ["all", "live", "upcoming", "ended"]
const ORDER: Record<HackathonStatus, number> = { live: 0, upcoming: 1, ended: 2 }

function isFilter(v: string | null): v is Filter {
  return v !== null && (FILTERS as string[]).includes(v)
}

/**
 * The hackathon home: a sidebar (status filter with counts, search, topics)
 * beside a grid of event cards. The status filter lives in the URL
 * (?status=live) so a filtered view can be shared.
 */
export function HackathonBrowser({ items }: { items: Item[] }) {
  const params = useSearchParams()
  const [filter, setFilter] = useState<Filter>(() => {
    const q = params.get("status")
    return isFilter(q) ? q : "all"
  })
  const [query, setQuery] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const now = useNow()

  const rows = useMemo(
    () => items.map((h) => ({ h, status: now === null ? h.initialStatus : hackathonStatus(h, now) })),
    [items, now],
  )
  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: rows.length, live: 0, upcoming: 0, ended: 0 }
    for (const r of rows) c[r.status] += 1
    return c
  }, [rows])
  const allTags = useMemo(() => Array.from(new Set(items.flatMap((h) => h.tags))).sort(), [items])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows
      .filter((r) => filter === "all" || r.status === filter)
      .filter((r) => tags.length === 0 || tags.every((t) => r.h.tags.includes(t)))
      .filter((r) => !q || `${r.h.name} ${r.h.summary} ${r.h.tags.join(" ")}`.toLowerCase().includes(q))
      .sort((a, b) => ORDER[a.status] - ORDER[b.status])
  }, [rows, filter, tags, query])

  function pick(next: Filter) {
    setFilter(next)
    const url = new URL(window.location.href)
    if (next === "all") url.searchParams.delete("status")
    else url.searchParams.set("status", next)
    window.history.replaceState(null, "", url)
  }

  const toggleTag = (t: string) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]))

  return (
    <div className="hk-layout">
      <aside className="hk-side" aria-label="Filters">
        <h2 className="hk-side-title">Filters</h2>

        <label className="hk-search">
          <span className="sr-only">Search hackathons</span>
          <input type="search" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>

        <p className="hk-side-label">Status</p>
        <ul className="hk-filters">
          {FILTERS.map((f) => (
            <li key={f}>
              <button type="button" className={filter === f ? "is-active" : ""} aria-pressed={filter === f} onClick={() => pick(f)}>
                {f !== "all" && <i className={`hk-dot is-${f}`} aria-hidden="true" />}
                <span>{f === "all" ? "All" : STATUS_LABEL[f]}</span>
                <em>{counts[f]}</em>
              </button>
            </li>
          ))}
        </ul>

        {allTags.length > 0 && (
          <>
            <p className="hk-side-label">Topics</p>
            <div className="hk-tags">
              {allTags.map((t) => (
                <button key={t} type="button" className={tags.includes(t) ? "is-active" : ""} aria-pressed={tags.includes(t)} onClick={() => toggleTag(t)}>
                  {t}
                </button>
              ))}
            </div>
          </>
        )}
      </aside>

      <section className="hk-main" aria-live="polite">
        {visible.length === 0 ? (
          <p className="hk-empty">
            {rows.length === 0
              ? "No hackathons yet."
              : "No hackathons match these filters."}
          </p>
        ) : (
          <ul className="hk-grid">
            {visible.map(({ h, status }) => (
              <li key={h.slug}>
                <Link href={`/hackathon/${h.slug}`} className="hk-card">
                  <span className="hk-card-top">
                    <span className={`hk-badge is-${status}`}>
                      <i aria-hidden="true" />
                      {STATUS_LABEL[status]}
                    </span>
                    <svg className="hk-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                  </span>
                  <strong>{h.name}</strong>
                  <span className="hk-card-dates">{formatDateRange(h.starts, h.ends)}</span>
                  <span className="hk-card-text">{h.summary}</span>
                  <span className="hk-card-foot">
                    <span className="hk-card-tags">
                      {h.tags.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </span>
                    <span className="hk-card-count">
                      {h.showcase.length} {h.showcase.length === 1 ? "project" : "projects"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
