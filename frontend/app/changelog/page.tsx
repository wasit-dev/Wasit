import type { Metadata } from "next"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { DocsToc } from "@/components/docs-toc"
import { readReleases } from "@/lib/changelog"
import "./changelog.css"

export const metadata: Metadata = {
  title: "Changelog — Wasit",
  description: "What changed in each Wasit release, newest first. The same file as CHANGELOG.md in the repository.",
}

export default function ChangelogPage() {
  const releases = readReleases()

  return (
    <>
      <div className="dx-legal">
        <div className="dx-legal-row">
          <article id="changelog-content" className="typeset typeset-docs changelog">
            <h1>Changelog</h1>
            <p>
              Every release of Wasit, newest first. This page renders{" "}
              <a href="https://github.com/wasit-dev/wasit/blob/main/CHANGELOG.md" target="_blank" rel="noreferrer noopener">
                CHANGELOG.md
              </a>{" "}
              from the repository. A version is listed here only once it is on npm.
            </p>

            <nav className="changelog-index" aria-label="Releases">
              {releases.map((r) => (
                <a key={r.version} href={`#v${r.version}`}>
                  {r.version}
                </a>
              ))}
            </nav>

            {releases.map((r) => (
              <section key={r.version} className="changelog-release">
                <header>
                  <h2 id={`v${r.version}`}>{r.version}</h2>
                  {r.prerelease && <span className="changelog-badge">pre-release</span>}
                  <time dateTime={r.date}>{r.date}</time>
                  <span className="changelog-links">
                    <a href={r.npmUrl} target="_blank" rel="noreferrer noopener">npm ↗</a>
                    {r.tagUrl && (
                      <a href={r.tagUrl} target="_blank" rel="noreferrer noopener">GitHub ↗</a>
                    )}
                  </span>
                </header>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{r.body}</ReactMarkdown>
              </section>
            ))}
          </article>
          <DocsToc contentSelector="#changelog-content" className="legal-toc" />
        </div>
      </div>
    </>
  )
}
