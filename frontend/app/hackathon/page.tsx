import type { Metadata } from "next"
import { Suspense } from "react"
import { HackathonBrowser } from "@/components/hackathon/HackathonBrowser"
import { HACKATHONS, statusAtBuild } from "@/lib/hackathon"
import "./hackathon.css"

export const metadata: Metadata = {
  title: "Hackathons — Wasit",
  description: "Hackathons for agents that pay: what is live, what is coming, and what has ended.",
}

export default function HackathonsPage() {
  const items = HACKATHONS.map((h) => ({ ...h, initialStatus: statusAtBuild(h) }))

  return (
    <div className="hk-wrap">
      <header className="hk-head">
        <p className="hk-kicker">Ecosystem</p>
        <h1>Hackathons</h1>
        <p>Build agents and services that pay or get paid over x402 and MPP, and check them with Wasit. Everything runs on test networks.</p>
      </header>
      <Suspense fallback={null}>
        <HackathonBrowser items={items} />
      </Suspense>
    </div>
  )
}
