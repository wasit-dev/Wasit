import type { Metadata } from "next"
import { Suspense } from "react"
import { HeroArt } from "@/components/hackathon/art"
import { HackathonBrowser } from "@/components/hackathon/HackathonBrowser"
import { HACKATHONS, statusAtBuild } from "@/lib/hackathon"
import "./hackathon.css"

export const metadata: Metadata = {
  title: "Hackathons — Wasit",
  description: "Hackathons for agents that pay: what is live, what is coming, and what has ended.",
}

const TrophyIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2z" />
  </svg>
)

const FolderIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2z" />
  </svg>
)

const two = (n: number) => String(n).padStart(2, "0")

export default function HackathonsPage() {
  const items = HACKATHONS.map((h) => ({ ...h, initialStatus: statusAtBuild(h) }))
  // Both numbers are counted from the data, never typed in.
  const projects = HACKATHONS.reduce((sum, h) => sum + h.showcase.length, 0)

  return (
    <>
      <section className="hk-hero">
        <HeroArt />
        <div className="hk-hero-in">
          <p className="hk-pill">Wasit Labs / Ecosystem</p>
          <h1>Build something that matters.</h1>
          <p className="hk-hero-sub">
            Explore hackathons, build payment-enabled applications, and showcase what you&rsquo;ve created with Wasit.
          </p>
          <ul className="hk-stats">
            <li>
              <span className="hk-stat-icon"><TrophyIcon /></span>
              <span>
                <strong>{two(HACKATHONS.length)}</strong>
                <small>{HACKATHONS.length === 1 ? "Hackathon" : "Hackathons"}</small>
              </span>
            </li>
            <li>
              <span className="hk-stat-icon"><FolderIcon /></span>
              <span>
                <strong>{two(projects)}</strong>
                <small>{projects === 1 ? "Project" : "Projects"}</small>
              </span>
            </li>
          </ul>
        </div>
      </section>

      <div className="hk-wrap">
        <Suspense fallback={null}>
          <HackathonBrowser items={items} />
        </Suspense>
      </div>
    </>
  )
}
