import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { EventTabs, type BuildView } from "@/components/hackathon/EventTabs"
import { StatusBadge } from "@/components/hackathon/StatusBadge"
import {
  HACKATHONS,
  findHackathon,
  formatDateRange,
  githubProfileUrl,
  statusAtBuild,
  safeHttpsUrl,
  stellarTestnetTxUrl,
} from "@/lib/hackathon"
import "../hackathon.css"

export function generateStaticParams() {
  return HACKATHONS.map((h) => ({ slug: h.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const h = findHackathon((await params).slug)
  return h ? { title: `${h.name} — Wasit`, description: h.summary } : {}
}

export default async function HackathonPage({ params }: { params: Promise<{ slug: string }> }) {
  const h = findHackathon((await params).slug)
  if (!h) notFound()

  // Submission text is untrusted: every link is checked here, on the server, before it reaches the page.
  const builds: BuildView[] = h.showcase.map((p) => {
    const tx = stellarTestnetTxUrl(p.txHash)
    return {
      name: p.name,
      team: p.team,
      summary: p.summary,
      network: p.network,
      verified: Boolean(p.verified && tx),
      repo: safeHttpsUrl(p.repoUrl),
      demo: safeHttpsUrl(p.demoUrl),
      tx,
      members: (p.members ?? []).flatMap((user) => {
        const url = githubProfileUrl(user)
        return url ? [{ user, url }] : []
      }),
    }
  })

  return (
    <div className="dx-legal">
      <div className="dx-legal-row">
        <div className="hk-event">
          <p className="hk-crumb">
            <Link href="/hackathon">Hackathons</Link>
          </p>
          <h1>{h.name}</h1>
          <p className="hackathon-meta-row">
            <StatusBadge hackathon={h} initial={statusAtBuild(h)} />
            <span className="hackathon-dates">{formatDateRange(h.starts, h.ends)}</span>
          </p>
          <p className="hk-event-tagline">{h.tagline}</p>

          <div className="hackathon-cta">
            {h.formUrl ? (
              <a className="hackathon-button" href={h.formUrl} target="_blank" rel="noreferrer noopener">
                Submit your project ↗
              </a>
            ) : (
              <span className="hackathon-button is-disabled" aria-disabled="true">Submissions open soon</span>
            )}
          </div>

          <Suspense fallback={null}>
            <EventTabs
              summary={h.summary}
              steps={h.steps}
              rules={h.rules}
              tracks={h.tracks}
              winners={h.winners}
              faq={h.faq}
              builds={builds}
              issuesUrl="https://github.com/wasit-dev/wasit/issues"
            />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
