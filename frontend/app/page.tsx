import Link from "next/link";
import { Bento } from "@/components/landing/Bento";
import { Effects } from "@/components/landing/Effects";
import { Networks } from "@/components/landing/Networks";
import { ProductBento } from "@/components/landing/ProductBento";
import { ProductGlow } from "@/components/landing/ProductGlow";
import { THEME_SCRIPT, ThemeToggle } from "@/components/landing/ThemeToggle";
import { Silk } from "@/components/landing/Silk";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { Who } from "@/components/landing/Who";
import { ART_ACTIONS, ART_CLI, ART_MCP, LOGO_SPRITE } from "@/components/landing/art";
import { DocsSearch } from "@/components/DocsSearch";
import { EcosystemMenu } from "@/components/landing/EcosystemMenu";
import { HomeNav } from "@/components/landing/HomeNav";
import "./landing.css";

const ACTION_URL = "https://github.com/wasit-dev/wasit/tree/main/action";

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const Lockup = ({ w, h }: { w: number; h: number }) => (
  <svg width={w} height={h} viewBox="0 0 336 112" role="img" aria-label="Wasit Labs" style={{ display: "block" }}>
    <use href="#wl-logo" />
  </svg>
);

const External = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
);

/** The two protocols, as the canvas has them. Logos: the x402 and MPP
 *  marks are in the sprite (art.ts); both belong to their owners. */
const PROTOCOLS = [
  { href: "https://www.x402.org", host: "x402.org", desc: "Open payment protocol for internet-native payments.", logo: <svg width="150" height="58" viewBox="0 0 486.3 187.4" role="img" aria-label="x402" style={{ display: "block" }}><use href="#logo-x402" /></svg> },
  { href: "https://mpp.dev", host: "mpp.dev", desc: "Machine-to-machine payment standard.", logo: <svg width="170" height="38" viewBox="0 0 81.2195 18" role="img" aria-label="MPP" style={{ display: "block" }}><use href="#logo-mpp" /></svg> },
];

const DEV_CARDS = [
  { title: "CLI", body: "Run and manage Wasit directly from your development environment.", href: "/docs/cli/overview", art: ART_CLI },
  { title: "MCP", body: "Connect Wasit to AI agents and compatible development tools.", href: "/docs/mcp/overview", art: ART_MCP },
  { title: "GitHub Actions", body: "Integrate Wasit into automated development workflows.", href: ACTION_URL, art: ART_ACTIONS, external: true },
];

const A = ({ href, children, className, rv }: { href: string; children: React.ReactNode; className?: string; rv?: string }) =>
  href.startsWith("http") ? (
    <a href={href} className={className} data-rv={rv} target="_blank" rel="noreferrer noopener">{children}</a>
  ) : (
    <Link href={href} className={className} data-rv={rv}>{children}</Link>
  );

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <div className="lp" id="top">
        <div aria-hidden="true" dangerouslySetInnerHTML={{ __html: LOGO_SPRITE }} />
        <HomeNav>
          <header className="lp-nav lp-pad">
            <a href="#top" aria-label="Wasit Labs, home" className="lp-nav-logo"><Lockup w={114} h={38} /></a>
            <nav aria-label="Main" className="lp-nav-links">
              <a href="#about">About</a>
              <a href="#products">Products</a>
              <EcosystemMenu />
              <a href="#developers">Developers</a>
              <a href="#contact">Contact</a>
            </nav>
            <div className="lp-nav-right">
              <DocsSearch />
              <ThemeToggle />
            </div>
          </header>
        </HomeNav>
        <div className="lp-top">
        <div aria-hidden="true" className="lp-hero-art">
          <div className="lp-hero-bg" />
          <Silk className="lp-silk" />
          <div className="lp-hero-veil" />
        </div>

        <div aria-hidden="true" className="lp-nav-spacer" />

        <section className="lp-hero lp-pad">
          <h1 className="serif">The trust layer for<br /><span className="lp-gtext">Machine Payment</span></h1>
          <p>Wasit Labs builds testing tools to make autonomous payments verifiable, transparent, and dependable.</p>
          <div className="lp-btns">
            <a href="#products" className="lp-btn lp-btn-primary">
              Explore Wasit
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 3v17M5 13l7 7 7-7" /></svg>
            </a>
            <Link href="/docs/overview/wasit" className="lp-glass">
              Read the docs
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7" /></svg>
            </Link>
          </div>
        </section>
        </div>

        <section id="about" className="lp-section lp-pad">
          <Who />
        </section>

        <section id="products" className="lp-section lp-pad">
          <div className="lp-pb-head" data-rv="rise">
            <div className="lp-product-top">
              <span>Product / Wasit</span>
              <span className="lp-pill">By Wasit Labs</span>
            </div>
            <h2 className="serif">Verify payments. Trust settlement.</h2>
            <p className="lp-product-lead">Wasit is an independent tester for x402 and MPP services. It runs the real payment flow against your service, from your terminal, your AI client or your pull requests, and checks settlement on the chain.</p>
          </div>
          <ProductBento />
          <ProductGlow />
          <div className="lp-pb-cta" data-rv="fade">
            <Link href="/docs/overview/wasit" className="lp-btn-solid">Explore Wasit Docs</Link>
          </div>
        </section>

        <section id="ecosystem" className="lp-section lp-pad">
          <p className="lp-eyebrow" data-rv="fade">Ecosystem</p>
          <div className="lp-head" data-rv="rise">
            <h2 className="serif">Across protocols and networks</h2>
            <p>Connecting with the protocols and blockchain networks powering the open ecosystem.</p>
          </div>
          <div className="lp-eco-h" data-rv="fade"><span>Protocols</span></div>
          <div className="lp-cards mb" data-rv-group>
            {PROTOCOLS.map((p) => (
              <a key={p.host} data-rv="blur" className="lp-card" href={p.href} target="_blank" rel="noreferrer noopener">
                <span className="lp-card-logo">{p.logo}</span>
                <span className="lp-card-desc">{p.desc}</span>
                <span className="lp-card-url">{p.host}<External /></span>
              </a>
            ))}
          </div>
          <Networks />
        </section>

        <section id="developers" className="lp-section lp-dev lp-pad">
          <p className="lp-eyebrow" data-rv="fade">Developer Resources</p>
          <div className="lp-head" data-rv="rise">
            <h2 className="serif">Build, integrate, and extend with Wasit</h2>
            <p>Developer tools and interfaces to bring Wasit into your applications, agents, and workflows.</p>
          </div>
          <div className="lp-cards" data-rv-group>
            {DEV_CARDS.map((c) => (
              <A key={c.title} href={c.href} className="lp-dev-card" rv="rise">
                <span aria-hidden="true" className="lp-rim" />
                <span className="lp-dev-art" dangerouslySetInnerHTML={{ __html: c.art }} />
                <span className="lp-dev-body"><b>{c.title}</b><span>{c.body}</span></span>
              </A>
            ))}
          </div>
        </section>

        <div className="lp-cta-wrap lp-pad">
          <div className="lp-cta" data-rv="zoom">
            <div aria-hidden="true" className="lp-cta-bg" />
            <Silk className="lp-silk lp-silk-cta" />
            <div aria-hidden="true" className="lp-cta-veil" />
            <div className="lp-cta-in">
              <h2 className="serif">Run your first check today</h2>
              <p>Install the command line, point it at your service, and read the result.</p>
              <div className="lp-cmd">
                <span className="lp-cmd-text">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5" /><line x1="12" y1="19" x2="20" y2="19" /></svg>
                  <span>npm install -g @wasit-dev/cli</span>
                </span>
                <Link href="/docs/start/try-it">Open the docs<Arrow /></Link>
              </div>
            </div>
          </div>
        </div>

        <SiteFooter />
      </div>
      <Effects />
      <Bento />
    </>
  );
}
