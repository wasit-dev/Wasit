import Link from "next/link";
import { ClientLogo } from "@/components/ClientLogo";

/**
 * The product section of the landing page: Wasit as a bento of what it is made
 * of. Each tile holds a small still picture that plays only while the pointer
 * is over the tile (CSS animations under :hover), so the page stays quiet
 * until someone looks at something. The command-line lines and the check names
 * are Wasit's real ones; the picture is a sketch, not a recording.
 */
const ACTION_URL = "https://github.com/wasit-dev/wasit/tree/main/action";

const CHECKS = [
  "X402-01 · 402 Response Status",
  "X402-02 · Payment Header Present",
  "X402-03 · Header Payload Decodable",
  "X402-04 · Required Fields Present",
  "X402-05 · Network Identifier Valid",
];

/** The Model Context Protocol mark (the three strokes of the project's own logo, drawn in the text colour). */
const McpMark = () => (
  <svg viewBox="16 12 164 178" width="30" height="32" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" aria-hidden="true">
    <path d="M25 97.8528L92.8822 29.9706C102.255 20.598 117.451 20.598 126.823 29.9706V29.9706C136.196 39.3431 136.196 54.5391 126.823 63.9117L75.5581 115.177" />
    <path d="M76.2652 114.47L126.823 63.9117C136.196 54.5391 151.392 54.5391 160.765 63.9117L161.118 64.2652C170.491 73.6378 170.491 88.8338 161.118 98.2063L99.7248 159.6C96.6006 162.724 96.6006 167.789 99.7248 170.913L112.331 183.52" />
    <path d="M109.853 46.9411L59.6482 97.1457C50.2756 106.518 50.2756 121.714 59.6482 131.087V131.087C69.0208 140.459 84.2167 140.459 93.5893 131.087L143.794 80.8822" />
  </svg>
);

const TICK = <path d="m4.5 8.4 2.2 2.2 4.8-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="pb-tick" />;

function Tile({ href, className, title, desc, children, external }: { href: string; className: string; title: string; desc: string; children: React.ReactNode; external?: boolean }) {
  const body = (
    <>
      <div className="pb-art">{children}</div>
      <div className="pb-text">
        <b>{title}</b>
        <span>{desc}</span>
      </div>
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noreferrer noopener" className={`lp-pb ${className}`} data-rv="rise">{body}</a>
  ) : (
    <Link href={href} className={`lp-pb ${className}`} data-rv="rise">{body}</Link>
  );
}

export function ProductBento() {
  return (
    <div className="lp-pb-grid" data-rv-group>
      {/* x402: a request is answered 402, pays, and is answered 200. */}
      <Tile href="/docs/checks/x402" className="pb-x402" title="x402" desc="The 402 challenge, the signed payment and the replay.">
        <div className="pb-flow" aria-hidden="true">
          <span className="pb-node">Client</span>
          <span className="pb-wire">
            <i className="pb-packet" />
            <em className="pb-tag pb-tag-a">402</em>
            <em className="pb-tag pb-tag-b">200 OK</em>
          </span>
          <span className="pb-node">Service</span>
        </div>
      </Tile>

      {/* MPP: charge and channel, as a run of small payments. */}
      <Tile href="/docs/checks/mpp-charge-mode" className="pb-mpp" title="MPP" desc="Charge and channel checks on test networks.">
        <div className="pb-bars" aria-hidden="true">
          {[34, 52, 40, 66, 48, 88, 58].map((h, i) => (
            <i key={i} style={{ ["--h" as string]: `${h}%`, ["--i" as string]: i }} className={i === 5 ? "pb-hot" : undefined} />
          ))}
        </div>
      </Tile>

      {/* CLI: the read-only run in a terminal. */}
      <Tile href="/docs/cli/overview" className="pb-cli" title="Command line" desc="Run the checks from your terminal; the read-only ones need no keys.">
        <div className="pb-term" aria-hidden="true">
          <div className="pb-term-bar"><i /><i /><i /><span>~/your-service</span></div>
          <div className="pb-term-body">
            <p className="pb-line" style={{ ["--d" as string]: "0s" }}><span className="pb-prompt">$</span> wasit run --read-only</p>
            {CHECKS.map((c, i) => (
              <p key={c} className="pb-line" style={{ ["--d" as string]: `${0.35 + i * 0.3}s` }}><span className="pb-ok">✓</span> {c}</p>
            ))}
            <p className="pb-line pb-verdict" style={{ ["--d" as string]: "2s" }}>conformant · 5 graded<span className="pb-caret" /></p>
          </div>
        </div>
      </Tile>

      {/* CI: what a pull request shows. */}
      <Tile href={ACTION_URL} external className="pb-ci" title="CI workflow" desc="Automate payment checks and surface verification results on every pull request.">
        <div className="pb-pr" aria-hidden="true">
          <div className="pb-pr-head">
            <span className="pb-pr-ic">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="5.5" r="2.2" /><circle cx="6" cy="18.5" r="2.2" /><circle cx="18" cy="18.5" r="2.2" /><path d="M6 7.7v8.6M18 16.3V11a3 3 0 0 0-3-3h-3.5m0 0 2.2-2.2M11.5 8l2.2 2.2" /></svg>
            </span>
            <span className="pb-pr-t"><b>Pull request</b><small>Wasit conformance</small></span>
            <span className="pb-pr-pill"><span className="pb-pr-run"><i className="pb-mini-spin" />running</span><span className="pb-pr-done">conformant</span></span>
          </div>
          <ul className="pb-steps">
            {CHECKS.map((c, i) => (
              <li key={c} style={{ ["--d" as string]: `${0.3 + i * 1.25}s` }}>
                <span className="pb-dot"><svg viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="7.5" className="pb-dot-bg" />{TICK}<circle cx="8" cy="8" r="6.4" className="pb-spin" /></svg></span>
                <span>{c.split(" · ")[1]}</span>
              </li>
            ))}
          </ul>
        </div>
      </Tile>

      {/* MCP: an agent in an AI client calls the tool. */}
      <Tile href="/docs/mcp/overview" className="pb-mcp" title="MCP server" desc="Let Claude, Codex, Cursor or VS Code run the checks.">
        <div className="pb-hub" aria-hidden="true">
          <svg className="pb-hub-lines" viewBox="0 0 200 130" preserveAspectRatio="none">
            <path d="M44 28 L92 58" /><path d="M156 28 L108 58" /><path d="M44 102 L92 72" /><path d="M156 102 L108 72" />
          </svg>
          <span className="pb-hub-c"><McpMark /></span>
          <span className="pb-hub-n pb-n1"><ClientLogo mark="claude" /></span>
          <span className="pb-hub-n pb-n2"><ClientLogo mark="openai" /></span>
          <span className="pb-hub-n pb-n3"><ClientLogo mark="cursor" /></span>
          <span className="pb-hub-n pb-n4"><ClientLogo mark="vscode" /></span>
        </div>
      </Tile>

      {/* On-chain: the chain, not the response, says it settled. */}
      <Tile href="/docs/overview/how-it-works" className="pb-chain" title="On-chain verification" desc="Settlement is read from the chain, not from the response.">
        <div className="pb-rows" aria-hidden="true">
          <div className="pb-row">
            <span className="pb-row-l">Service says</span>
            <span className="pb-row-r">200 OK</span>
          </div>
          <div className="pb-row pb-row-chain">
            <span className="pb-row-l">Chain says</span>
            <span className="pb-row-r">
              <span className="pb-chk">checking</span>
              <span className="pb-set">settled ✓</span>
            </span>
            <i className="pb-scan" />
          </div>
        </div>
      </Tile>
    </div>
  );
}
