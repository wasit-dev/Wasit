import type { Metadata } from "next"
import { CommunityBrowser } from "@/components/community/CommunityBrowser"
import { CommunityHeroArt } from "@/components/hackathon/art"
import { COMMUNITY_EVENTS, communityStatusAtBuild } from "@/lib/community"
import "../hackathon/hackathon.css"

export const metadata: Metadata = {
  title: "Community — Wasit",
  description: "Workshops, meetups and community gatherings across the Wasit ecosystem.",
}

/** The line arrow that moves up and to the right on hover (see .hk-follow in hackathon.css). */
const ArrowOut = () => (
  <svg className="hk-follow-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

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
        <CommunityBrowser items={items}>
          <div className="hk-follow">
            <p>Follow Wasit Labs for updates and community activities.</p>
            <ul>
              <li>
                <a href="https://x.com/wasithq" target="_blank" rel="noreferrer noopener" aria-label="Wasit Labs on X">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  X
                  <ArrowOut />
                </a>
              </li>
              <li>
                <a href="https://github.com/wasit-dev/wasit" target="_blank" rel="noreferrer noopener" aria-label="Wasit Labs on GitHub">
                  <svg width="22" height="22" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" />
                  </svg>
                  GitHub
                  <ArrowOut />
                </a>
              </li>
            </ul>
          </div>
        </CommunityBrowser>
      </div>
    </>
  )
}
