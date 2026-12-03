import { DocsMarkdown } from "@/components/docs-article"
import { AiTabs } from "@/components/ai-tabs"
import { getAiIntegrations } from "@/lib/content"
import type { ClientMark } from "@/components/ClientLogo"

/** Which mark each tab carries; a tab with none (Other clients) gets a plug. */
const MARK_BY_TAB: Record<string, ClientMark> = {
  "claude-code": "claude",
  "claude-desktop": "claude",
  codex: "openai",
  cursor: "cursor",
  "vs-code": "vscode",
  "github-copilot-cli": "copilot",
}

/**
 * "MCP Guide - AI Integrations": one card, one tab per AI client, each tab
 * holding that client's setup. The Markdown is rendered here, on the server,
 * for every tab; the tabs only choose which panel shows.
 */
export function AiIntegrations() {
  const data = getAiIntegrations()
  if (!data) return null
  return (
    <section className="dx-ai">
      <p className="dx-ai-kicker">MCP GUIDE / AI CLIENT INTEGRATIONS</p>
      <h1>Connect Wasit to your AI tools</h1>
      <p className="dx-ai-sub">Use Wasit with your preferred AI-powered development environment through MCP.</p>
      {data.intro ? (
        <div className="dx-ai-intro">
          <DocsMarkdown markdown={data.intro} />
        </div>
      ) : null}
      <AiTabs
        tabs={data.tabs.map((t) => ({ id: t.id, name: t.name, mark: MARK_BY_TAB[t.id] ?? null }))}
        panels={data.tabs.map((t) => (
          <DocsMarkdown key={t.id} markdown={t.markdown} />
        ))}
      />
    </section>
  )
}
