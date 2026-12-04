import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { StatusBadge } from "@/components/hackathon/StatusBadge"
import {
  HACKATHONS,
  findHackathon,
  formatDateRange,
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

  return (
    <div className="dx-legal">
      <div className="dx-legal-row">
        <article className="typeset typeset-docs hackathon">
          <p className="hk-crumb">
            <Link href="/hackathon">Hackathons</Link>
          </p>
          <h1>{h.name}</h1>
          <p className="hackathon-meta-row">
            <StatusBadge hackathon={h} initial={statusAtBuild(h)} />
            <span className="hackathon-dates">{formatDateRange(h.starts, h.ends)}</span>
          </p>
          <p>{h.summary}</p>

          <div className="hackathon-cta">
            {h.formUrl ? (
              <a className="hackathon-button" href={h.formUrl} target="_blank" rel="noreferrer noopener">
                Submit your project ↗
              </a>
            ) : (
              <span className="hackathon-button is-disabled" aria-disabled="true">Submissions open soon</span>
            )}
          </div>

          <h2 id="how-to-submit">How to submit</h2>
          <ol>
            <li>Build your project and keep the repository public.</li>
            <li>Run Wasit against a service you own and keep the run&rsquo;s result.</li>
            <li>Fill in the form with your repository, a demo link, and the transaction hash from your run.</li>
            <li>Tick the box that lets us show your project on this page.</li>
          </ol>

          <h2 id="rules">Rules</h2>
          <ul>
            <li>Test networks only. No real funds.</li>
            <li>Run Wasit only against a service you operate, or the Wasit example service. Never against someone else&rsquo;s service without their written permission.</li>
            <li>Only projects whose owners ticked the showcase box appear below.</li>
          </ul>

          <h2 id="showcase">Showcase</h2>
          {h.showcase.length === 0 ? (
            <p className="hackathon-empty">No projects yet. The first ones will appear here once they are submitted and reviewed.</p>
          ) : (
            <ul className="hackathon-grid">
              {h.showcase.map((p) => {
                const repo = safeHttpsUrl(p.repoUrl)
                const demo = safeHttpsUrl(p.demoUrl)
                const tx = stellarTestnetTxUrl(p.txHash)
                return (
                  <li key={`${p.team}-${p.name}`} className="hackathon-card">
                    <h3>{p.name}</h3>
                    <p className="hackathon-team">{p.team}</p>
                    <p>{p.summary}</p>
                    <p className="hackathon-meta">
                      <span className="changelog-badge">{p.network}</span>
                      {p.verified && tx && <span className="changelog-badge">settlement read on chain</span>}
                    </p>
                    <p className="hackathon-links">
                      {repo && <a href={repo} target="_blank" rel="noreferrer noopener">Repository ↗</a>}
                      {demo && <a href={demo} target="_blank" rel="noreferrer noopener">Demo ↗</a>}
                      {tx && <a href={tx} target="_blank" rel="noreferrer noopener">Transaction ↗</a>}
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </article>
      </div>
    </div>
  )
}
