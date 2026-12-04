import type { Metadata } from "next"
import Link from "next/link"
import { DocsToc } from "@/components/docs-toc"

export const metadata: Metadata = {
  title: "Privacy Policy — Wasit",
  description: "Privacy Policy for Wasit, an open-source protocol-compliance tester for the x402 and MPP payment protocols.",
}

export default function PrivacyPage() {
  return (
    <>
      <div className="dx-legal">
        <div className="dx-legal-row">
          <div className="article-wrap">
            <article id="privacy-content" className="typeset typeset-docs legal-typeset">
            <h1>Privacy Policy</h1>
            <p><em>Last updated: 4 December 2026.</em></p>

            <h2 id="scope">1. Scope</h2>
            <p>
              Wasit is developed and maintained by Wasit Labs. This policy
              covers two things: this documentation website (usewasit.dev
              and its subpages), and the Wasit CLI, MCP server, and core
              library you install from npm. It doesn’t cover third-party
              services you point Wasit at while testing them — their own
              privacy policies apply to whatever data they collect.
            </p>

            <h2 id="this-website">2. This Website</h2>
            <p>
              This site uses Vercel Web Analytics to count page views, so
              we can see how many people read the documentation and which
              pages they use. It sets no cookies. A visit is recognised by
              a hash of the incoming request, and that visitor session is
              discarded after 24 hours; no personal identifiers are
              collected, and the data is not tied to any individual or IP
              address. For each page view it records the time, the page,
              the referring site, an approximate location, and the
              browser, operating system and device type. We see only
              aggregated statistics. See{" "}
              <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noreferrer noopener">
                Vercel Web Analytics’ privacy documentation
              </a>
              .
            </p>
            <p>
              The site has no user accounts and no forms that collect
              personal information. Vercel is our hosting provider. To
              operate and secure the platform it keeps standard server
              logs (IP address, requested path, timestamp, user agent) and
              may process that technical information for those purposes —
              not for Wasit’s own use. See{" "}
              <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noreferrer noopener">
                Vercel’s privacy policy
              </a>{" "}
              for details on that layer.
            </p>

            <h2 id="cli-mcp-server-core-library">3. The CLI, MCP Server, and Core Library</h2>
            <p>
              Wasit runs on your own machine or infrastructure. It does not
              phone home, does not send telemetry to the maintainer, and
              does not collect usage analytics. When you run a check, it
              talks directly to the payment service and the network
              endpoints you configure — those requests go where you point
              them, not through Wasit’s maintainer.
            </p>

            <h2 id="data-handling-security">4. Data Handling &amp; Security</h2>
            <p>
              Wasit collects nothing about you, but it does handle
              credentials and it does create transactions. This is what
              that means in practice. The details are in the{" "}
              <Link href="/docs/security/overview">Security policy</Link>.
            </p>
            <ul>
              <li>
                <strong>Your keys stay with you.</strong> Wasit signs with
                keys you supply, read from environment variables on your own
                machine (the CLI also loads a <code>.env</code> file from the
                folder it runs in). It does not log or store them and does
                not send them to its maintainer. What leaves your machine is
                the signed payment or commitment, never the key. Over MCP,
                keys are never accepted as tool arguments, so an agent
                never handles one.
              </li>
              <li>
                <strong>Credentials are used as you configure them.</strong>{" "}
                You decide which key signs, for which network, against which
                service. Wasit does not choose them for you.
              </li>
              <li>
                <strong>Transactions are public.</strong> A payment Wasit
                signs and sends is recorded on a public blockchain network.
                Its addresses, amount and hash are visible to anyone and
                cannot be erased.
              </li>
              <li>
                <strong>Reports and logs are yours.</strong> The results and
                logs Wasit writes are files on your machine or in your CI.
                Whether they are shared, for example in a public CI log, is
                up to you.
              </li>
              <li>
                <strong>You keep your credentials safe.</strong> You are
                responsible for how your keys are stored and who can read
                them. Use a dedicated account with only the balance a run
                needs, and never a key that has another purpose.
              </li>
            </ul>

            <h2 id="third-party-links">5. Third-party Links</h2>
            <p>
              Pages here link out to GitHub, npm, X, Telegram, and Stellar
              documentation. Once you follow one of those links, that
              site’s own privacy policy applies. The Wasit Labs Telegram
              community is hosted by Telegram: what you post there, and your
              account details, are handled under Telegram’s own terms and
              privacy policy, not this one.
            </p>

            <h2 id="changes">6. Changes</h2>
            <p>
              If this policy changes in a way that matters, the date at
              the top of this page will be updated.
            </p>

            <h2 id="contact">7. Contact</h2>
            <p>
              Questions can be raised as an issue on{" "}
              <a href="https://github.com/wasit-dev/wasit" target="_blank" rel="noreferrer noopener">
                GitHub
              </a>{" "}
              or via{" "}
              <a href="https://x.com/wasithq" target="_blank" rel="noreferrer noopener">
                X
              </a>.
            </p>
            </article>
          </div>
          <DocsToc contentSelector="#privacy-content" className="legal-toc" />
        </div>
      </div>
    </>
  )
}
