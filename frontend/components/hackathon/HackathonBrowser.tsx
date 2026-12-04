"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useNow } from "@/hooks/use-now"
import GlideSelect from "@/components/ui/GlideSelect"
import { CoverArt } from "@/components/hackathon/art"
import {
  STATUS_LABEL,
  formatDateRange,
  hackathonStatus,
  type Hackathon,
  type HackathonStatus,
} from "@/lib/hackathon"

type Item = Hackathon & { initialStatus: HackathonStatus }
type Sort = "newest" | "oldest"

const STATUSES: HackathonStatus[] = ["live", "upcoming", "ended"]
const TAG_LIMIT = 8

function parseStatuses(value: string | null): HackathonStatus[] {
  return (value ?? "")
    .split(",")
    .filter((v): v is HackathonStatus => (STATUSES as string[]).includes(v))
}

/** Start date as a number for sorting; a hackathon with no dates yet counts as the newest. */
function startKey(h: Hackathon): number {
  const t = h.starts ? Date.parse(h.starts) : NaN
  return Number.isNaN(t) ? Number.MAX_SAFE_INTEGER : t
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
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

function Check({ label, count, checked, onChange }: { label: string; count: number; checked: boolean; onChange: () => void }) {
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

/**
 * The hackathon home below the header: filters on the left (status and topics
 * as check boxes, each group collapsible), and on the right a search bar, a
 * sort menu, the result count and the cards. Status filters live in the URL
 * (?status=live,upcoming) so a filtered view can be shared.
 */
export function HackathonBrowser({ items }: { items: Item[] }) {
  const params = useSearchParams()
  const [statuses, setStatuses] = useState<HackathonStatus[]>(() => parseStatuses(params.get("status")))
  const [tags, setTags] = useState<string[]>([])
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<Sort>("newest")
  const [showAllTags, setShowAllTags] = useState(false)
  const now = useNow()

  const rows = useMemo(
    () => items.map((h) => ({ h, status: now === null ? h.initialStatus : hackathonStatus(h, now) })),
    [items, now],
  )
  const statusCount = useMemo(() => {
    const c: Record<HackathonStatus, number> = { live: 0, upcoming: 0, ended: 0 }
    for (const r of rows) c[r.status] += 1
    return c
  }, [rows])
  const tagCount = useMemo(() => {
    const c = new Map<string, number>()
    for (const h of items) for (const t of h.tags) c.set(t, (c.get(t) ?? 0) + 1)
    return Array.from(c.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [items])
  const shownTags = showAllTags ? tagCount : tagCount.slice(0, TAG_LIMIT)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = rows
      .filter((r) => statuses.length === 0 || statuses.includes(r.status))
      .filter((r) => tags.length === 0 || tags.some((t) => r.h.tags.includes(t)))
      .filter((r) => !q || `${r.h.name} ${r.h.tagline} ${r.h.summary} ${r.h.host} ${r.h.tags.join(" ")}`.toLowerCase().includes(q))
    list.sort((a, b) => (sort === "newest" ? startKey(b.h) - startKey(a.h) : startKey(a.h) - startKey(b.h)))
    return list
  }, [rows, statuses, tags, query, sort])

  function toggleStatus(s: HackathonStatus) {
    const next = statuses.includes(s) ? statuses.filter((x) => x !== s) : [...statuses, s]
    setStatuses(next)
    const url = new URL(window.location.href)
    if (next.length === 0) url.searchParams.delete("status")
    else url.searchParams.set("status", next.join(","))
    window.history.replaceState(null, "", url)
  }
  const toggleTag = (t: string) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]))

  return (
    <div className="hk-layout">
      <aside className="hk-side" aria-label="Filters">
        <h2 className="hk-side-title">Filter by</h2>

        <Group title="Status">
          {STATUSES.map((s) => (
            <Check key={s} label={STATUS_LABEL[s]} count={statusCount[s]} checked={statuses.includes(s)} onChange={() => toggleStatus(s)} />
          ))}
        </Group>

        {tagCount.length > 0 && (
          <Group title="Topics">
            {shownTags.map(([t, n]) => (
              <Check key={t} label={t} count={n} checked={tags.includes(t)} onChange={() => toggleTag(t)} />
            ))}
            {tagCount.length > TAG_LIMIT && (
              <button type="button" className="hk-more" onClick={() => setShowAllTags((v) => !v)}>
                {showAllTags ? "Show less" : "Show more"}
              </button>
            )}
          </Group>
        )}
      </aside>

      <section className="hk-main">
        <div className="hk-bar">
          <label className="hk-search">
            <span className="sr-only">Search hackathons</span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input type="search" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <div className="hk-sort">
            <GlideSelect
              ariaLabel="Sort by"
              value={sort}
              onChange={(v) => setSort(v as Sort)}
              options={[
                { value: "newest", label: "Newest first" },
                { value: "oldest", label: "Oldest first" },
              ]}
              size="lg"
              align="right"
              radius={8}
              menuWidth={190}
              accentColor="#2a8dff"
              surfaceColor="var(--bg)"
              highlightColor="color-mix(in srgb, var(--fg) 9%, var(--bg))"
              textColor="var(--fg)"
            />
          </div>
        </div>

        <p className="hk-count" aria-live="polite">
          {visible.length} {visible.length === 1 ? "Result" : "Results"}
        </p>

        {visible.length === 0 ? (
          <p className="hk-empty">{rows.length === 0 ? "No hackathons yet." : "No hackathons match these filters."}</p>
        ) : (
          <ul className="hk-grid">
            {visible.map(({ h, status }, i) => (
              <li key={h.slug}>
                <Link href={`/hackathon/${h.slug}`} className="hk-card">
                  <span className="hk-cover">
                    <CoverArt variant={i} />
                    <span className={`hk-badge is-${status}`}>
                      <i aria-hidden="true" />
                      {STATUS_LABEL[status]}
                    </span>
                  </span>
                  <span className="hk-card-meta">
                    {formatDateRange(h.starts, h.ends)} • {h.host}
                  </span>
                  <strong>{h.name}</strong>
                  <span className="hk-card-desc">{h.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
