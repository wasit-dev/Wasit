import Link from "next/link"
import { DocsSearch } from "./DocsSearch"
import { THEME_SCRIPT, ThemeToggle } from "./landing/ThemeToggle"
import { LOGO_SPRITE } from "./landing/art"

/**
 * The docs top bar of the Wasit Labs redesign: lockup, a "Docs" pill,
 * search and the light/dark switch. Replaces <Nav variant="docs"> on the
 * docs routes only (the legal pages still use Nav). The saved theme is
 * applied before first paint by THEME_SCRIPT, shared with the landing page.
 */
export function DocsNav() {
  return (
    <header className="dx-top">
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <span aria-hidden="true" className="dx-sprite" dangerouslySetInnerHTML={{ __html: LOGO_SPRITE }} />
      <Link href="/" aria-label="Wasit Labs, home" className="dx-logo">
        <svg width="114" height="38" viewBox="0 0 336 112" role="img" aria-label="Wasit Labs">
          <use href="#wl-logo" />
        </svg>
      </Link>
      <Link href="/docs/overview/wasit" className="dx-pill">Docs</Link>
      <span className="dx-sp" />
      <DocsSearch />
      <ThemeToggle />
    </header>
  )
}
