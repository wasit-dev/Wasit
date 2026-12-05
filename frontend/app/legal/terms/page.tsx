import type { Metadata } from "next"
import Link from "next/link"
import { DocsToc } from "@/components/docs-toc"

export const metadata: Metadata = {
  title: "Terms of Service — Wasit",
  description: "Terms of Service for Wasit, an open-source protocol-compliance tester for the x402 and MPP payment protocols.",
}

/**
 * Standalone legal page: the same .article-wrap prose column as
 * app/legal/privacy/page.tsx, paired with a sticky Line Sidebar-style table
 * of contents (components/docs-toc.tsx). Content is written directly
 * here (not pulled from a repo doc) since it's specific to the hosted
 * site rather than the project's own documentation.
 */
export default function TermsPage() {
  return (
    <>
      <div className="dx-legal">
        <div className="dx-legal-row">
          <div className="article-wrap">
            <article id="terms-content" className="typeset typeset-docs legal-typeset">
            <h1>Terms of Service</h1>
            <p><em>Last updated: December 2026.</em></p>

            <h2 id="what-wasit-is">1. What Wasit Is</h2>
            <p>
              Wasit is an open-source protocol-compliance tester for the x402 and MPP
              (Machine Payments Protocol) payment protocols. It is developed and
              maintained by Wasit Labs. It is built for public test networks:
              Stellar for both protocols, and Base, Ethereum and Solana for x402. It
              ships as a CLI, an MCP server, and a shared core library
              (<code>@wasit-dev/cli</code>, <code>@wasit-dev/server</code>,
              <code>@wasit-dev/core</code>), published to npm under the
              Apache License 2.0. It is a testing tool: it inspects and runs real
              payment flows (including on-chain settlement checks) against services
              you point it at. This website is documentation and a landing page for
              that project — it is not a paid product, an account-based service, or
              a custodian of funds.
            </p>

            <h2 id="open-source-license">2. Open-source License</h2>
            <p>
              The Wasit source code is licensed under the{" "}
              <a href="https://github.com/wasit-dev/wasit/blob/main/LICENSE" target="_blank" rel="noreferrer noopener">
                Apache License 2.0
              </a>. That license, not this page, governs your rights to
              use, modify, and redistribute the code. If the two ever
              conflict on a code-licensing question, the LICENSE file in
              the repository controls.
            </p>

            <h2 id="authorized-use">3. Authorized Use</h2>
            <p>
              Only run Wasit against a service you own, or one whose operator
              has given you explicit written permission to test. This is a
              condition of using it, not a feature of the software: no tool can
              tell from a URL who operates the service behind it, and Wasit will
              not stop you from pointing it somewhere you should not. You are
              responsible for where you point it.
            </p>
            <p>
              Running payment flows against a service you are not authorized to
              test can put load and unwanted transactions on that service, and
              may breach its operator’s terms or the law. That is your
              responsibility, not Wasit’s.
            </p>

            <h2 id="no-warranty">4. No Warranty &amp; Limitation of Liability</h2>
            <p>
              Wasit is provided &ldquo;as is,&rdquo; without warranty of
              any kind, as stated in the Apache 2.0 license. Wasit’s
              maintainer is not liable for losses arising from its use,
              including funds moved by the payment flows it exercises.
            </p>

            <h2 id="testing-risks">5. Testing Risks &amp; Responsibilities</h2>
            <p>
              Wasit does not simulate payments. It signs with keys you supply and
              sends real payments, and several checks settle real transactions.
              You are responsible for understanding what a run does before you
              start it.
            </p>
            <ul>
              <li>
                <strong>Networks.</strong> Wasit is built and tested for test
                networks: Stellar testnet, and for x402 also Base Sepolia,
                Ethereum Sepolia and Solana devnet. Payments on any other network
                are refused by default. A beta opt-in can sign x402 payments on
                Stellar mainnet; it is off by default, capped, and described in
                the <Link href="/docs/security/overview">Security policy</Link>.
              </li>
              <li>
                <strong>A test network is not risk-free.</strong> Checks still
                sign and settle real transactions there, can use up a test
                balance, and expose a key if you handle it carelessly. Use a
                dedicated account, never a key that has held funds you care
                about.
              </li>
              <li>
                <strong>Check before you run.</strong> You are responsible for
                checking the network, the target and the key before you run a
                command. <code>wasit run --dry-run</code> shows what would be
                signed without signing it.
              </li>
              <li>
                <strong>Destructive operations.</strong> One check,{" "}
                <code>MPP-13</code>, closes a payment channel. The settlement is
                final and the channel cannot be reopened. It is skipped by
                default and runs only with <code>--allow-destructive</code> and a
                named channel. If you enable it, you are responsible for
                understanding that consequence first.
              </li>
              <li>
                <strong>Agents.</strong> If you let an AI agent run Wasit over
                MCP, you are responsible for what it runs. Checks that spend
                money spend on every call, and an agent that retries them can
                drain the account that pays.
              </li>
            </ul>

            <h2 id="testing-results">6. Testing Results &amp; Limitations</h2>
            <p>
              A passing result does not guarantee that a service is secure,
              bug-free, or fully compliant with every implementation of the
              protocol. Wasit checks specific conditions and behaviors defined by
              its test suites, against one target, on one network, at the time of
              the run.
            </p>
            <p>
              A check can also be skipped or end without a verdict, for example
              when no payer key is present, and a failure can come from the
              target, the network or your setup. Read what a check covers in the
              check catalogue before relying on its result.
            </p>

            <h2 id="using-this-website">7. Using This Website</h2>
            <p>
              You’re free to browse and link to this site. Please don’t
              attempt to disrupt it (scraping at abusive rates, attempting
              to break the hosting, and similar) or use it to distribute
              malware or misleading claims about the project.
            </p>

            <h2 id="third-party-services">8. Third-party Services</h2>
            <p>
              This site is hosted on Vercel and its source is on GitHub;
              the published packages are distributed via npm. The services you
              point Wasit at, and the networks it uses, are run by others. Your
              use of all of them is governed by their own terms, not this page.
            </p>

            <h2 id="changes">9. Changes</h2>
            <p>
              These terms may be updated as the project evolves. Material
              changes will be reflected by updating the date at the top of
              this page.
            </p>

            <h2 id="contact">10. Contact</h2>
            <p>
              Questions about these terms can be raised as an issue on{" "}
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
          <DocsToc contentSelector="#terms-content" className="legal-toc" />
        </div>
      </div>
    </>
  )
}
