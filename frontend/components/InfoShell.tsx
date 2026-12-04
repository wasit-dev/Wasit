import type { ReactNode } from "react"
import { SiteFooter } from "@/components/landing/SiteFooter"
import { HideOnScroll } from "@/components/landing/HideOnScroll"
import { SiteNav } from "@/components/landing/SiteNav"
import { THEME_SCRIPT } from "@/components/landing/ThemeToggle"
import { LOGO_SPRITE } from "@/components/landing/art"
import "../app/docs/docs.css"
import "../app/landing.css"

/**
 * The shell for the standalone pages that are not developer docs
 * (/changelog, /hackathon): the homepage navbar, the page in the docs reading
 * style, and the landing footer. The legal pages and the docs keep the docs
 * top bar (see app/legal/layout.tsx).
 */
export function InfoShell({ children }: { children: ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <span aria-hidden="true" className="dx-sprite" dangerouslySetInnerHTML={{ __html: LOGO_SPRITE }} />
      <HideOnScroll>
        <SiteNav />
      </HideOnScroll>
      <div className="dx">{children}</div>
      <div className="lp">
        <SiteFooter flat />
      </div>
    </>
  )
}
