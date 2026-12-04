import type { Metadata } from "next"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { ChangelogRail } from "@/components/ChangelogRail"
import { readReleases } from "@/lib/changelog"
import "./changelog.css"

export const metadata: Metadata = {
  title: "Changelog — Wasit",
  description: "Follow the latest updates, improvements, and releases across Wasit Labs products.",
}

const KIND_LABEL = { beta: "Beta", stable: "Stable" } as const

export default function ChangelogPage() {
  const releases = readReleases()

  return (
    <div className="cl-wrap">
      <header className="cl-head">
        <h1>Changelog</h1>
        <p>Follow the latest updates, improvements, and releases across Wasit Labs products.</p>
        <p className="cl-source">
          Rendered from{" "}
          <a href="https://github.com/wasit-dev/wasit/blob/main/CHANGELOG.md" target="_blank" rel="noreferrer noopener">
            CHANGELOG.md
          </a>{" "}
          in the repository.
        </p>
      </header>

      <div className="cl-layout">
        <div className="cl-main">
          <nav className="cl-chips" aria-label="Releases">
            {releases.map((r) => (
              <a key={r.version} href={`#v${r.version}`}>
                {r.version}
              </a>
            ))}
          </nav>

          {releases.map((r) => (
            <article key={r.version} className="cl-card">
              <header>
                <div className="cl-row">
                  <h2 id={`v${r.version}`}>{r.version}</h2>
                  <span className={`cl-kind is-${r.kind}`}>{KIND_LABEL[r.kind]}</span>
                </div>
                <div className="cl-row cl-meta">
                  <time dateTime={r.date}>{r.dateLabel}</time>
                  <span className="cl-links">
                    <a href={r.npmUrl} target="_blank" rel="noreferrer noopener">npm ↗</a>
                    {r.tagUrl && <a href={r.tagUrl} target="_blank" rel="noreferrer noopener">GitHub ↗</a>}
                  </span>
                </div>
              </header>
              <div className="typeset typeset-docs cl-body">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{r.body}</ReactMarkdown>
              </div>
            </article>
          ))}
        </div>

        <aside className="cl-aside">
          <ChangelogRail items={releases.map((r) => ({ version: r.version, kind: r.kind }))} />
        </aside>
      </div>
    </div>
  )
}
