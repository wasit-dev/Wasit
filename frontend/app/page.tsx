import Link from "next/link";
import { Bento } from "@/components/landing/Bento";
import { Effects } from "@/components/landing/Effects";
import { Networks } from "@/components/landing/Networks";
import { THEME_SCRIPT, ThemeToggle } from "@/components/landing/ThemeToggle";
import { Silk } from "@/components/landing/Silk";
import { Who } from "@/components/landing/Who";
import { ART_ACTIONS, ART_CLI, ART_MCP, ART_PRODUCT, LOGO_SPRITE } from "@/components/landing/art";
import { DocsSearch } from "@/components/DocsSearch";
import "./landing.css";

const GITHUB_URL = "https://github.com/wasit-dev/wasit";
const ACTION_URL = "https://github.com/wasit-dev/wasit/tree/main/action";
const X_URL = "https://x.com/wasithq";
const MAIL = "contact@usewasit.dev";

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

const FOOTER_COLS = [
  { title: "Product", links: [["Command line", "/docs/cli/overview"], ["MCP server", "/docs/mcp/overview"], ["GitHub Action", ACTION_URL], ["Check catalogue", "/docs/checks/overview"]] },
  { title: "Resources", links: [["Docs", "/docs/overview/wasit"], ["Security", "/docs/security/overview"], ["GitHub", GITHUB_URL]] },
  { title: "Legal", links: [["Privacy", "/legal/privacy"], ["Terms", "/legal/terms"]] },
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
        <div className="lp-top">
        <div aria-hidden="true" className="lp-hero-art">
          <div className="lp-hero-bg" />
          <Silk className="lp-silk" />
          <div className="lp-hero-veil" />
        </div>

        <header className="lp-nav lp-pad">
          <a href="#top" aria-label="Wasit Labs, home" className="lp-nav-logo"><Lockup w={114} h={38} /></a>
          <nav aria-label="Main" className="lp-nav-links">
            <a href="#about">About</a>
            <a href="#products">Products</a>
            <a href="#ecosystem">Ecosystem</a>
            <a href="#developers">Developers</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="lp-nav-right">
            <DocsSearch />
            <ThemeToggle />
          </div>
        </header>

        <section className="lp-hero lp-pad">
          <h1 className="serif">The trust layer for<br />Machine Payment</h1>
          <p>Wasit Labs builds testing tools to make autonomous payments verifiable, transparent, and dependable.</p>
          <div className="lp-btns">
            <a href="#products" className="lp-btn lp-btn-primary">
              Explore Wasit
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 3v17M5 13l7 7 7-7" /></svg>
            </a>
            <Link href="/docs/overview/wasit" className="lp-star">
              <span aria-hidden="true" className="lp-star-b" />
              <span aria-hidden="true" className="lp-star-t" />
              <span className="lp-star-in">
                Read the docs
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7" /></svg>
              </span>
            </Link>
          </div>
        </section>
        </div>

        <section id="about" className="lp-section lp-pad">
          <Who />
        </section>

        <section id="products" className="lp-section lp-pad">
          <div className="lp-product" data-rv="rise">
            <span aria-hidden="true" className="lp-rim" />
            <div className="lp-product-main">
              <div className="lp-product-top">
                <span>Product / Wasit</span>
                <span className="lp-pill">By Wasit Labs</span>
              </div>
              <h2 className="serif">Verify payments. Trust settlement.</h2>
              <p className="lp-product-lead">An independent payment verification tool for x402 and MPP services, validating payment flows against on-chain settlement records.</p>
              <div className="lp-feats">
                <div className="lp-feat">
                  <span aria-hidden="true" className="lp-feat-ic"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="3" /><polyline points="8 10 11 12.5 8 15" /><line x1="13" y1="15" x2="16" y2="15" /></svg></span>
                  <div>
                    <h3>Real-world payment flows</h3>
                    <p>Execute payment flows against your service using real client interactions on supported networks.</p>
                    <Link href="/docs/cli/overview" className="lp-link">Explore CLI documentation<Arrow /></Link>
                  </div>
                </div>
                <div className="lp-feat">
                  <span aria-hidden="true" className="lp-feat-ic"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><path d="M17 13v8M13 17h8" /></svg></span>
                  <div>
                    <h3>On-chain settlement verification</h3>
                    <p>Validate settlement using network records, independently of your service response.</p>
                    <Link href="/docs/overview/how-it-works" className="lp-link">How verification works<Arrow /></Link>
                  </div>
                </div>
              </div>
              <Link href="/docs/overview/wasit" className="lp-btn-solid">Explore Wasit Docs</Link>
            </div>
            <div className="lp-product-art">
              <div className="lp-art-frame" dangerouslySetInnerHTML={{ __html: ART_PRODUCT }} />
            </div>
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
          <p className="lp-note">Logos belong to their owners.</p>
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
            <Silk className="lp-silk lp-silk-cta" dark />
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

        <footer id="contact" className="lp-footer lp-pad">
          <div aria-hidden="true" className="lp-footer-glow" />
          <div className="lp-footer-top">
            <div className="lp-footer-brand">
              <a href="#top" aria-label="Wasit Labs, home" style={{ display: "flex", height: 40, lineHeight: 0 }}><Lockup w={120} h={40} /></a>
              <p>Wasit Labs builds testing tools for payment-enabled applications.</p>
              <a className="mail" href={`mailto:${MAIL}`}>{MAIL}</a>
            </div>
            <div className="lp-footer-cols">
              {FOOTER_COLS.map((col) => (
                <div key={col.title}>
                  <h3>{col.title}</h3>
                  <ul>
                    {col.links.map(([label, href]) => (
                      <li key={label}><A href={href}>{label}</A></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="lp-footer-bottom">
            <p>© {new Date().getFullYear()} Wasit Labs. All Rights Reserved.</p>
            <div className="lp-social">
              <a href={GITHUB_URL} aria-label="GitHub" target="_blank" rel="noreferrer noopener"><svg width="22" height="22" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" /></svg></a>
              <a href={X_URL} aria-label="X" target="_blank" rel="noreferrer noopener"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg></a>
            </div>
          </div>
          <div aria-hidden="true" className="lp-footer-word"><span>Wasit</span></div>
        </footer>
      </div>
      <Effects />
      <Bento />
    </>
  );
}
