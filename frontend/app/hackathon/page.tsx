import type { Metadata } from "next"
import { Suspense } from "react"
import { HackathonIllustration } from "@/components/hackathon/illustration"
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
    <>
      <section className="hk-hero">
        <HackathonIllustration />
        <div className="hk-hero-in">
          <h1>Build something that matters.</h1>
          <p className="hk-hero-sub">
            Explore hackathons, build payment-enabled applications, and showcase what you&rsquo;ve created with Wasit.
          </p>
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
