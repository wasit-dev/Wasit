import type { Metadata } from "next"
import { CommunityBrowser } from "@/components/community/CommunityBrowser"
import { CommunityHeroArt } from "@/components/hackathon/art"
import { COMMUNITY_EVENTS, communityStatusAtBuild } from "@/lib/community"
import "../hackathon/hackathon.css"

export const metadata: Metadata = {
  title: "Community — Wasit",
  description: "Workshops, meetups and community gatherings across the Wasit ecosystem.",
}

export default function CommunityPage() {
  const items = COMMUNITY_EVENTS.map((e) => ({ ...e, initialStatus: communityStatusAtBuild(e) }))

  return (
    <>
      <section className="hk-hero">
        <CommunityHeroArt />
        <div className="hk-hero-in">
          <h1>Connect beyond code.</h1>
          <p className="hk-hero-sub">
            Meet developers, exchange ideas, and grow together through workshops, meetups, and community gatherings across the Wasit ecosystem.
          </p>
        </div>
      </section>

      <div className="hk-wrap">
        <CommunityBrowser items={items} />
        <p className="hk-follow">
          Follow along on{" "}
          <a href="https://x.com/wasithq" target="_blank" rel="noreferrer noopener">X ↗</a> and{" "}
          <a href="https://github.com/wasit-dev/wasit" target="_blank" rel="noreferrer noopener">GitHub ↗</a>.
        </p>
      </div>
    </>
  )
}
