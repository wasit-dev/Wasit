"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { OutlineMenu, type OutlineEntry } from "@/components/hackathon/OutlineMenu"
import type { Faq, IdeaGroup, ResourceGroup, Track, Winner } from "@/lib/hackathon"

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
  ideas: IdeaGroup[]
  resources: ResourceGroup[]
  timeline: string
  prizePool: string | null
  builds: BuildView[]
  issuesUrl: string
}

const TABS = [
  { id: "winners", label: "Winners" },
  { id: "details", label: "Details" },
  { id: "builds", label: "Builds" },
  { id: "hackers", label: "Hackers" },
  { id: "ideas", label: "Ideas" },
  { id: "resources", label: "Resources" },
] as const
type TabId = (typeof TABS)[number]["id"]

/** These tabs have an outline on the left; the others use the full width. */
const WITH_OUTLINE: TabId[] = ["details", "ideas", "resources"]

const isTab = (v: string | null): v is TabId => TABS.some((t) => t.id === v)

/** A titled box: the title sits on the border, and the heading id feeds the outline. */
function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section className="hk-sec">
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  )
}

/** Line arrow that moves up and to the right when its link is hovered (.hk-res-arrow in hackathon.css). */
const ArrowOut = () => (
  <svg className="hk-res-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

/** Titles of the Details sections: the boxes and the outline read the same list. */
const DETAILS = {
  overview: "Overview",
  "submission-requirements": "Submission requirements",
  rules: "Rules",
  prizes: "Prizes",
  "key-dates": "Key dates",
  tracks: "Tracks",
  "hackathon-support": "Hackathon support",
} as const
const entriesOf = (o: Record<string, string>): OutlineEntry[] => Object.entries(o).map(([id, label]) => ({ id, label }))

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

export function EventTabs({ summary, steps, rules, tracks, winners, faq, ideas, resources, timeline, prizePool, builds, issuesUrl }: Props) {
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
  const outline = WITH_OUTLINE.includes(tab)
  const outlineEntries: OutlineEntry[] =
    tab === "details"
      ? entriesOf(DETAILS)
      : tab === "ideas"
        ? ideas.map((g) => ({ id: slug(g.group), label: g.group }))
        : tab === "resources"
          ? resources.map((g) => ({ id: slug(g.group), label: g.group }))
          : []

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

      <div className={`hk-body${outline ? " has-outline" : ""}`}>
        {outline && outlineEntries.length > 0 && (
          <aside className="hk-outline">
            {/* key: a fresh outline for each tab */}
            <OutlineMenu key={tab} entries={outlineEntries} />
          </aside>
        )}

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="hk-panel typeset typeset-docs">
          {tab === "winners" &&
            (winners.length === 0 ? (
              <p className="hackathon-empty">Winners will be announced after the hackathon ends and the submissions are reviewed.</p>
            ) : (
              <ol>{winners.map((w) => <li key={w.place}><strong>{w.place}</strong> · {w.project} ({w.team})</li>)}</ol>
            ))}

          {tab === "details" && (
            <>
              <Section id="overview" title={DETAILS["overview"]}>
                <p>{summary}</p>
              </Section>
              <Section id="submission-requirements" title={DETAILS["submission-requirements"]}>
                <ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
              </Section>
              <Section id="rules" title={DETAILS["rules"]}>
                <ul>{rules.map((r) => <li key={r}>{r}</li>)}</ul>
              </Section>
              <Section id="prizes" title={DETAILS["prizes"]}>
                <p className={prizePool ? "" : "hackathon-empty"}>{prizePool ?? "The prize pool will be announced."}</p>
              </Section>
              <Section id="key-dates" title={DETAILS["key-dates"]}>
                <p className={timeline.startsWith("Dates") ? "hackathon-empty" : ""}>{timeline}</p>
              </Section>
              <Section id="tracks" title={DETAILS["tracks"]}>
                {tracks.length === 0 ? (
                  <p className="hackathon-empty">Tracks have not been announced yet.</p>
                ) : (
                  <ul>{tracks.map((t) => <li key={t.name}><strong>{t.name}</strong>: {t.description}</li>)}</ul>
                )}
              </Section>
              <Section id="hackathon-support" title={DETAILS["hackathon-support"]}>
                {faq.length > 0 && (
                  <dl className="hk-faq">
                    {faq.map((f) => (
                      <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>
                    ))}
                  </dl>
                )}
                <p>
                  Have a question about the hackathon? Ask it as an issue on the project&rsquo;s{" "}
                  <a href={issuesUrl} target="_blank" rel="noreferrer noopener">GitHub repository ↗</a>, or reach us on{" "}
                  <a href="https://x.com/wasithq" target="_blank" rel="noreferrer noopener">X ↗</a>.
                </p>
              </Section>
            </>
          )}

          {tab === "builds" &&
            (builds.length === 0 ? (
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
            ))}

          {tab === "hackers" &&
            (hackers.size === 0 ? (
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
            ))}

          {tab === "ideas" &&
            (ideas.length === 0 ? (
              <p className="hackathon-empty">Ideas will be added here.</p>
            ) : (
              ideas.map((g) => (
                <Section key={g.group} id={slug(g.group)} title={g.group}>
                  <ul>{g.items.map((it) => <li key={it.title}><strong>{it.title}.</strong> {it.text}</li>)}</ul>
                </Section>
              ))
            ))}

          {tab === "resources" &&
            (resources.length === 0 ? (
              <p className="hackathon-empty">Resources will be added here.</p>
            ) : (
              resources.map((g) => (
                <Section key={g.group} id={slug(g.group)} title={g.group}>
                  {g.intro && <p className="hk-intro">{g.intro}</p>}
                  <ul>
                    {g.links.map((l) => (
                      <li key={l.href}>
                        {l.href.startsWith("/") ? (
                          <Link href={l.href}>{l.label}</Link>
                        ) : (
                          <a href={l.href} target="_blank" rel="noreferrer noopener">{l.label}<ArrowOut /></a>
                        )}{" "}
                        — {l.note}
                      </li>
                    ))}
                  </ul>
                </Section>
              ))
            ))}
        </div>
      </div>
    </div>
  )
}
