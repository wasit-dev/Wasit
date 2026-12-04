import Link from "next/link"
import { DocsSearch } from "@/components/DocsSearch"
import { EcosystemMenu } from "./EcosystemMenu"
import { ThemeToggle } from "./ThemeToggle"
import "./SiteNav.css"

/**
 * The homepage navbar for the pages that are not developer docs
 * (/hackathon, /changelog): the same lockup, links, Ecosystem menu, search
 * and theme switch as the landing page. Its links point at the homepage's
 * sections. It draws the lockup from the #wl-logo sprite, so the page must
 * carry LOGO_SPRITE (components/landing/art.ts), and it needs the `.lp`
 * wrapper for its styles (see InfoShell).
 */
export function SiteNav() {
  return (
    <header className="lp-nav lp-pad">
      <Link href="/" aria-label="Wasit Labs, home" className="lp-nav-logo">
        <svg width={114} height={38} viewBox="0 0 336 112" role="img" aria-label="Wasit Labs" style={{ display: "block" }}>
          <use href="#wl-logo" />
        </svg>
      </Link>
      <nav aria-label="Main" className="lp-nav-links">
        <Link href="/#about">About</Link>
        <Link href="/#products">Products</Link>
        <EcosystemMenu />
        <Link href="/#developers">Developers</Link>
        <Link href="/#contact">Contact</Link>
      </nav>
      <div className="lp-nav-right">
        <DocsSearch />
        <ThemeToggle />
      </div>
    </header>
  )
}
