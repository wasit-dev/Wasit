import type { Metadata } from "next"
import { TELEGRAM_URL } from "@/lib/social"
import { FollowLinks } from "@/components/hackathon/FollowLinks"
import { CommunityBrowser } from "@/components/community/CommunityBrowser"
import { CommunityIllustration } from "@/components/hackathon/illustration"
import { COMMUNITY_EVENTS, communityStatusAtBuild } from "@/lib/community"
import "../hackathon/hackathon.css"

export const metadata: Metadata = {
  title: "Community — Wasit",
  description: "Workshops, meetups and community events hosted by Wasit Labs.",
}

export default function CommunityPage() {
  const items = COMMUNITY_EVENTS.map((e) => ({ ...e, initialStatus: communityStatusAtBuild(e) }))

  return (
    <>
      <section className="hk-hero">
        <CommunityIllustration />
        <div className="hk-hero-in">
          <h1>Connect beyond code.</h1>
          <p className="hk-hero-sub">
            Meet developers, exchange ideas, and grow together through workshops, meetups, and community events hosted by Wasit Labs.
          </p>
          <p className="hk-hero-cta">
            <a className="hackathon-button" href={TELEGRAM_URL} target="_blank" rel="noreferrer noopener">
              Join us on Telegram ↗
            </a>
          </p>
        </div>
      </section>

      <div className="hk-wrap">
        <CommunityBrowser items={items}>
          <FollowLinks />
        </CommunityBrowser>
      </div>
    </>
  )
}
