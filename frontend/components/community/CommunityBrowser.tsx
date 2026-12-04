"use client"

import { useMemo, useState } from "react"
import { CommunityCover } from "@/components/hackathon/art"
import { Check, Group } from "@/components/hackathon/filters"
import GlideSelect from "@/components/ui/GlideSelect"
import { useNow } from "@/hooks/use-now"
import {
  COMMUNITY_KINDS,
  COMMUNITY_STATUS_LABEL,
  communityStatus,
  formatEventDate,
  type CommunityEvent,
  type CommunityKind,
  type CommunityStatus,
} from "@/lib/community"
import { safeHttpsUrl } from "@/lib/hackathon"

type Item = CommunityEvent & { initialStatus: CommunityStatus }
type Sort = "newest" | "oldest"
const STATUSES: CommunityStatus[] = ["upcoming", "past"]

/** Date as a number for sorting; an event with no date yet counts as the newest. */
const dateKey = (e: CommunityEvent) => {
  const t = e.date ? Date.parse(e.date) : NaN
  return Number.isNaN(t) ? Number.MAX_SAFE_INTEGER : t
}

/** The community list: the same layout as the hackathon list, filtered by status and type. */
export function CommunityBrowser({ items, children }: { items: Item[]; children?: React.ReactNode }) {
  const [statuses, setStatuses] = useState<CommunityStatus[]>([])
  const [kinds, setKinds] = useState<CommunityKind[]>([])
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<Sort>("newest")
  const now = useNow()

  const rows = useMemo(
    () => items.map((e) => ({ e, status: now === null ? e.initialStatus : communityStatus(e, now) })),
    [items, now],
  )
  const statusCount = useMemo(() => {
    const c: Record<CommunityStatus, number> = { upcoming: 0, past: 0 }
    for (const r of rows) c[r.status] += 1
    return c
  }, [rows])
  const kindCount = useMemo(() => {
    const c: Record<CommunityKind, number> = { Workshop: 0, Meetup: 0, Gathering: 0 }
    for (const e of items) c[e.kind] += 1
    return c
  }, [items])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = rows
      .filter((r) => statuses.length === 0 || statuses.includes(r.status))
      .filter((r) => kinds.length === 0 || kinds.includes(r.e.kind))
      .filter((r) => !q || `${r.e.name} ${r.e.tagline} ${r.e.host} ${r.e.kind} ${r.e.place ?? ""}`.toLowerCase().includes(q))
    list.sort((a, b) => (sort === "newest" ? dateKey(b.e) - dateKey(a.e) : dateKey(a.e) - dateKey(b.e)))
    return list
  }, [rows, statuses, kinds, query, sort])

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

  return (
    <div className="hk-layout">
      <aside className="hk-side" aria-label="Filters">
        <h2 className="hk-side-title">Filter by</h2>
        <Group title="Status">
          {STATUSES.map((s) => (
            <Check key={s} label={COMMUNITY_STATUS_LABEL[s]} count={statusCount[s]} checked={statuses.includes(s)} onChange={() => setStatuses((cur) => toggle(cur, s))} />
          ))}
        </Group>
        <Group title="Type">
          {COMMUNITY_KINDS.map((k) => (
            <Check key={k} label={k} count={kindCount[k]} checked={kinds.includes(k)} onChange={() => setKinds((cur) => toggle(cur, k))} />
          ))}
        </Group>
      </aside>

      <section className="hk-main">
        <div className="hk-bar">
          <label className="hk-search">
            <span className="sr-only">Search events</span>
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
          <p className="hk-empty">
            {rows.length === 0
              ? "No community events yet. Workshops, meetups and gatherings will be listed here once they are scheduled."
              : "No events match these filters."}
          </p>
        ) : (
          <ul className="hk-grid">
            {visible.map(({ e, status }, i) => {
              const href = safeHttpsUrl(e.url ?? undefined)
              const body = (
                <>
                  <span className="hk-cover">
                    <CommunityCover variant={i} />
                    <span className={`hk-badge ${status === "upcoming" ? "is-upcoming" : "is-ended"}`}>
                      <i aria-hidden="true" />
                      {e.kind} · {COMMUNITY_STATUS_LABEL[status]}
                    </span>
                  </span>
                  <span className="hk-card-meta">
                    {formatEventDate(e.date)}
                    {e.place ? ` • ${e.place}` : ""} • {e.host}
                  </span>
                  <strong>{e.name}</strong>
                  <span className="hk-card-desc">{e.tagline}</span>
                </>
              )
              return (
                <li key={e.slug}>
                  {href ? (
                    <a href={href} target="_blank" rel="noreferrer noopener" className="hk-card">{body}</a>
                  ) : (
                    <div className="hk-card">{body}</div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
        {children}
      </section>
    </div>
  )
}
