"use client"

import { useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import type { Faq, Track, Winner } from "@/lib/hackathon"

/** A build with its links already checked on the server (safeHttpsUrl, stellarTestnetTxUrl). */
export type BuildView = {
  name: string
  team: string
  summary: string
  network: string
  verified: boolean
  repo: string | null
  demo: string | null
  tx: string | null
  members: { user: string; url: string }[]
}

type Props = {
  summary: string
  steps: string[]
  rules: string[]
  tracks: Track[]
  winners: Winner[]
  faq: Faq[]
  builds: BuildView[]
  issuesUrl: string
}

const TABS = [
  { id: "details", label: "Details" },
  { id: "builds", label: "Builds" },
  { id: "hackers", label: "Hackers" },
  { id: "tracks", label: "Tracks" },
  { id: "ask", label: "Ask question" },
] as const
type TabId = (typeof TABS)[number]["id"]

const isTab = (v: string | null): v is TabId => TABS.some((t) => t.id === v)

export function EventTabs({ summary, steps, rules, tracks, winners, faq, builds, issuesUrl }: Props) {
  const params = useSearchParams()
  const first = params.get("tab")
  const [tab, setTab] = useState<TabId>(isTab(first) ? first : "details")
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})

  // Builders, once each, with the projects they appear in.
  const hackers = new Map<string, { url: string; projects: string[] }>()
  for (const b of builds)
    for (const m of b.members) {
      const cur = hackers.get(m.user) ?? { url: m.url, projects: [] }
      cur.projects.push(b.name)
      hackers.set(m.user, cur)
    }

  const counts: Partial<Record<TabId, number>> = { builds: builds.length, hackers: hackers.size }

  function select(id: TabId) {
    setTab(id)
    const url = new URL(window.location.href)
    if (id === "details") url.searchParams.delete("tab")
    else url.searchParams.set("tab", id)
    window.history.replaceState(null, "", url)
  }
  function onKey(e: React.KeyboardEvent, i: number) {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
    if (!d) return
    e.preventDefault()
    const next = TABS[(i + d + TABS.length) % TABS.length].id
    select(next)
    refs.current[next]?.focus()
  }

  return (
    <div className="hk-tabs">
      <div role="tablist" aria-label="Hackathon" className="hk-tablist">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { refs.current[t.id] = el }}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            className="hk-tab"
            onClick={() => select(t.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
            {counts[t.id] !== undefined && <em>{counts[t.id]}</em>}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="hk-panel typeset typeset-docs">
        {tab === "details" && (
          <>
            <h2 id="about">About</h2>
            <p>{summary}</p>
            <h2 id="how-to-submit">How to submit</h2>
            <ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <h2 id="rules">Rules</h2>
            <ul>{rules.map((r) => <li key={r}>{r}</li>)}</ul>
            <h2 id="winners">Winners</h2>
            {winners.length === 0 ? (
              <p className="hackathon-empty">Winners will be announced after the hackathon ends and the submissions are reviewed.</p>
            ) : (
              <ol>{winners.map((w) => <li key={w.place}><strong>{w.place}</strong> · {w.project} ({w.team})</li>)}</ol>
            )}
          </>
        )}

        {tab === "builds" && (
          builds.length === 0 ? (
            <p className="hackathon-empty">No builds yet. The first ones will appear here once they are submitted and reviewed.</p>
          ) : (
            <ul className="hackathon-grid">
              {builds.map((b) => (
                <li key={`${b.team}-${b.name}`} className="hackathon-card">
                  <h3>{b.name}</h3>
                  <p className="hackathon-team">{b.team}</p>
                  <p>{b.summary}</p>
                  <p className="hackathon-meta">
                    <span className="changelog-badge">{b.network}</span>
                    {b.verified && b.tx && <span className="changelog-badge">settlement read on chain</span>}
                  </p>
                  <p className="hackathon-links">
                    {b.repo && <a href={b.repo} target="_blank" rel="noreferrer noopener">Repository ↗</a>}
                    {b.demo && <a href={b.demo} target="_blank" rel="noreferrer noopener">Demo ↗</a>}
                    {b.tx && <a href={b.tx} target="_blank" rel="noreferrer noopener">Transaction ↗</a>}
                  </p>
                </li>
              ))}
            </ul>
          )
        )}

        {tab === "hackers" && (
          hackers.size === 0 ? (
            <p className="hackathon-empty">
              No builders listed yet. A builder appears here with their GitHub account once their project is reviewed and
              they ticked the box that allows it.
            </p>
          ) : (
            <ul className="hk-hackers">
              {Array.from(hackers.entries()).map(([user, h]) => (
                <li key={user}>
                  <span className="hk-avatar" aria-hidden="true">{user.slice(0, 1).toUpperCase()}</span>
                  <span>
                    <a href={h.url} target="_blank" rel="noreferrer noopener">@{user} ↗</a>
                    <small>{h.projects.join(", ")}</small>
                  </span>
                </li>
              ))}
            </ul>
          )
        )}

        {tab === "tracks" && (
          tracks.length === 0 ? (
            <p className="hackathon-empty">Tracks have not been announced yet.</p>
          ) : (
            <ul className="hackathon-grid">
              {tracks.map((t) => (
                <li key={t.name} className="hackathon-card">
                  <h3>{t.name}</h3>
                  <p>{t.description}</p>
                </li>
              ))}
            </ul>
          )
        )}

        {tab === "ask" && (
          <>
            {faq.length > 0 && (
              <dl className="hk-faq">
                {faq.map((f) => (
                  <div key={f.q}>
                    <dt>{f.q}</dt>
                    <dd>{f.a}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p>
              Have a question about the hackathon? Ask it as an issue on the project&rsquo;s{" "}
              <a href={issuesUrl} target="_blank" rel="noreferrer noopener">GitHub repository ↗</a>, or reach us on{" "}
              <a href="https://x.com/wasithq" target="_blank" rel="noreferrer noopener">X ↗</a>.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
