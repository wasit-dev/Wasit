import type { ReactNode } from "react"
import { DocsNav } from "@/components/DocsNav"
import { SiteFooter } from "@/components/landing/SiteFooter"
import "../docs/docs.css"
import "../landing.css"

/**
 * The legal pages share the redesigned shell: the docs top bar (the same
 * lockup, search and theme switch), the article in the docs reading style,
 * and the landing page footer.
 */
export default function LegalLayout({ children }: { children: ReactNode }) {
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
