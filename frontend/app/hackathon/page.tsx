import type { Metadata } from "next"
import { Nav } from "@/components/Nav"
import { Footer } from "@/components/Footer"
import { HACKATHON, SHOWCASE, safeHttpsUrl, stellarTestnetTxUrl } from "@/lib/hackathon"
import "./hackathon.css"

export const metadata: Metadata = {
  title: "Hackathon — Wasit",
  description: "A mini hackathon for agents that pay. Rules, how to submit, and the projects built so far.",
}

function formatRange(start: string | null, end: string | null): string {
  if (!start || !end) return "Dates to be announced"
  return `${start} to ${end}`
}

export default function HackathonPage() {
  const { name, starts, ends, formUrl } = HACKATHON

  return (
    <>
      <Nav />
      <div className="wrap legal-page-wrap">
        <div className="article-wrap">
          <article className="typeset hackathon">
            <h1>{name}</h1>
            <p className="hackathon-dates">{formatRange(starts, ends)}</p>
            <p>
              Build an agent or a service that pays or gets paid over x402 or MPP, then
              check it with Wasit. Everything runs on test networks.
            </p>

            <div className="hackathon-cta">
              {formUrl ? (
                <a className="hackathon-button" href={formUrl} target="_blank" rel="noreferrer noopener">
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
            {SHOWCASE.length === 0 ? (
              <p className="hackathon-empty">No projects yet. The first ones will appear here once they are submitted and reviewed.</p>
            ) : (
              <ul className="hackathon-grid">
                {SHOWCASE.map((p) => {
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
      <Footer />
    </>
  )
}
