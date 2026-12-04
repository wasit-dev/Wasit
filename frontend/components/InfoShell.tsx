import type { ReactNode } from "react"
import { DocsNav } from "@/components/DocsNav"
import { SiteFooter } from "@/components/landing/SiteFooter"
import "../app/docs/docs.css"
import "../app/landing.css"

/**
 * The redesigned shell for standalone pages (/changelog, /hackathon): the
 * docs top bar, the page in the docs reading style, and the landing footer.
 * Same frame as app/legal/layout.tsx.
 */
export function InfoShell({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="dx">
        <DocsNav />
        {children}
      </div>
      <div className="lp">
        <SiteFooter flat />
      </div>
    </>
  )
}
