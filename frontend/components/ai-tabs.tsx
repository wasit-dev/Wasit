"use client"

import { useEffect, useState, type ReactNode } from "react"
import { ClientLogo, type ClientMark } from "@/components/ClientLogo"

type Tab = { id: string; name: string; mark: ClientMark | null }

/**
 * The tab row and panel switch of the AI Integrations page. The panels arrive
 * already rendered; this only shows one. The tab follows the URL hash
 * (#codex), so a link to one client opens its tab, and a click updates the hash.
 */
export function AiTabs({ tabs, panels }: { tabs: Tab[]; panels: ReactNode[] }) {
  const [active, setActive] = useState(tabs[0].id)

  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      if (tabs.some((t) => t.id === id)) setActive(id)
    }
    fromHash()
    window.addEventListener("hashchange", fromHash)
    return () => window.removeEventListener("hashchange", fromHash)
  }, [tabs])

  function pick(id: string) {
    setActive(id)
    history.replaceState(null, "", `#${id}`)
    window.dispatchEvent(new Event("hashchange")) // keeps the "on this page" rail in step
  }

  const current = tabs.find((t) => t.id === active) ?? tabs[0]

  return (
    <div>
      <div className="dx-ai-tabs" role="tablist" aria-label="AI clients">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={t.id === active}
            aria-controls={`panel-${t.id}`}
            className="dx-ai-tab"
            onClick={() => pick(t.id)}
          >
            {t.mark ? <ClientLogo mark={t.mark} className="dx-ai-mark" /> : <PlugIcon />}
            {t.name}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={t.id !== active} className="dx-ai-panel">
          <h2 className="dx-ai-title">
            {t.mark ? <ClientLogo mark={t.mark} className="dx-ai-mark dx-ai-mark-lg" /> : <PlugIcon large />}
            {t.name}
          </h2>
          {panels[i]}
        </div>
      ))}
      <span hidden>{current.name}</span>
    </div>
  )
}

function PlugIcon({ large }: { large?: boolean }) {
  const size = large ? 26 : 16
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="dx-ai-mark">
      <path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0V8ZM12 18v4" />
    </svg>
  )
}
