"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createPortal } from "react-dom"

type SearchEntry = { title: string; group: string; url: string; content: string }
type Hit = { entry: SearchEntry; score: number; excerpt: string }

function SearchIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="7" cy="7" r="5.25" />
      <path d="M11 11l3.5 3.5" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Scores one index entry against a query (every word must match) with no external search
 * library — the whole docs set is a few dozen short pages, so a plain
 * substring/occurrence scorer is enough and ships with zero added
 * dependencies. Title matches (exact > prefix > substring) outweigh
 * group-name and body matches; body occurrences are capped so one
 * word repeated fifty times in a long page can't out-rank an exact
 * title hit elsewhere. Returns null for a non-match rather than a
 * zero score, so callers can filter with a plain truthy check.
 */
function scoreEntry(entry: SearchEntry, query: string): Hit | null {
  const q = query.trim().toLowerCase()
  if (!q) return null
  // Every word has to appear somewhere in the entry (title, group or body), in any order.
  const words = q.split(/\s+/).filter(Boolean)

  const title = entry.title.toLowerCase()
  const group = entry.group.toLowerCase()
  const content = entry.content.toLowerCase()

  let score = 0
  let firstIndex = -1
  let firstWord = words[0]
  for (const w of words) {
    let part = 0
    if (title === w) part += 100
    else if (title.startsWith(w)) part += 60
    else if (title.includes(w)) part += 40
    if (group.includes(w)) part += 10

    const at = content.indexOf(w)
    if (at !== -1) {
      let occurrences = 0
      let pos = at
      while (pos !== -1 && occurrences < 10) {
        occurrences++
        pos = content.indexOf(w, pos + w.length)
      }
      part += Math.min(occurrences * 3, 24)
      if (firstIndex === -1) {
        firstIndex = at
        firstWord = w
      }
    }
    if (part === 0) return null
    score += part
  }
  // The whole phrase as typed, in one piece, ranks above scattered words.
  if (words.length > 1) {
    if (title.includes(q)) score += 40
    else if (content.includes(q)) score += 15
  }

  let excerpt = entry.content.slice(0, 140).trim()
  if (firstIndex !== -1) {
    const start = Math.max(0, firstIndex - 50)
    const end = Math.min(entry.content.length, firstIndex + firstWord.length + 70)
    excerpt =
      (start > 0 ? "…" : "") + entry.content.slice(start, end).trim() + (end < entry.content.length ? "…" : "")
  }

  return { entry, score, excerpt }
}

/**
 * Owns only the toggle/index-loading/keyboard-shortcut state. Query and
 * the active result index live in <SearchPanel> instead, which only
 * exists in the tree while `open` is true — mounting it fresh each open
 * is how it starts blank, rather than an effect resetting old state
 * (avoids react-hooks/set-state-in-effect: setState calls belong in
 * event handlers, not synchronously in an effect body).
 */
export function DocsSearch() {
  // "closing" keeps the modal mounted for the fade-out.
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed")
  const open = phase !== "closed"
  const setOpen = (next: boolean | ((v: boolean) => boolean)) =>
    setPhase((p) => {
      const want = typeof next === "function" ? next(p === "open") : next
      return want ? "open" : p === "open" ? "closing" : p
    })
  const [index, setIndex] = useState<SearchEntry[] | null>(null)
  const [loadError, setLoadError] = useState(false)

  // Global ⌘K / Ctrl+K toggle + Escape close, active on every page (not
  // just while the panel is open) so it behaves like a real command
  // palette rather than something you can only reach by clicking.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((v) => !v)
      } else if (e.key === "Escape") {
        setOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  // Lazy-load the index on first open rather than on every page load —
  // it's small, but there's no reason to fetch it for visitors who
  // never touch search. setIndex/setLoadError run inside the fetch's
  // async callbacks, not synchronously in the effect body, so this is
  // the supported pattern.
  useEffect(() => {
    if (phase !== "closing") return
    const t = setTimeout(() => setPhase("closed"), 190)
    return () => clearTimeout(t)
  }, [phase])

  useEffect(() => {
    if (!open || index || loadError) return
    let cancelled = false
    fetch("/docs/search-index")
      .then((res) => {
        if (!res.ok) throw new Error(`search index ${res.status}`)
        return res.json() as Promise<SearchEntry[]>
      })
      .then((data) => {
        if (!cancelled) setIndex(data)
      })
      .catch(() => {
        if (!cancelled) setLoadError(true)
      })
    return () => {
      cancelled = true
    }
  }, [open, index, loadError])

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  return (
    <>
      <button type="button" className="nav-search" onClick={() => setOpen(true)} aria-label="Search Wasit">
        <SearchIcon />
        <span>Search</span>
        <kbd>⌘K</kbd>
      </button>

      {open && <SearchPanel index={index} loadError={loadError} closing={phase === "closing"} onClose={() => setOpen(false)} />}
    </>
  )
}

function SearchPanel({
  index,
  loadError,
  closing,
  onClose,
}: {
  index: SearchEntry[] | null
  loadError: boolean
  closing: boolean
  onClose: () => void
}) {
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    listRef.current?.querySelector(".is-active")?.scrollIntoView({ block: "nearest" })
  }, [activeIndex])

  const results = useMemo<Hit[]>(() => {
    if (!index || !query.trim()) return []
    return index
      .map((entry) => scoreEntry(entry, query))
      .filter((hit): hit is Hit => hit !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
  }, [index, query])

  function handleQueryChange(value: string) {
    setQuery(value)
    setActiveIndex(0)
  }

  function go(url: string) {
    onClose()
    router.push(url)
  }

  // Rendered on <body>, not inside the nav: a modal inside the nav's
  // stacking context sits under later sections (the call to action), and
  // would inherit the page's theme variables only by accident.
  return createPortal(
    <div className={`search-overlay${closing ? " is-closing" : ""}`} onClick={onClose}>
      <div
        className="search-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Search Wasit"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="search-input-row">
          <SearchIcon />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault()
                setActiveIndex((i) => Math.min(i + 1, Math.max(results.length - 1, 0)))
              } else if (e.key === "ArrowUp") {
                e.preventDefault()
                setActiveIndex((i) => Math.max(i - 1, 0))
              } else if (e.key === "Enter" && results[activeIndex]) {
                go(results[activeIndex].entry.url)
              }
            }}
            placeholder="Search docs, hackathons, community…"
            aria-label="Search Wasit"
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="search-esc">Esc</kbd>
        </div>

        <div className="search-results" ref={listRef}>
          {loadError && <p className="search-empty">Couldn&apos;t load the search index. Try reloading the page.</p>}
          {!loadError && !index && <p className="search-empty">Loading…</p>}
          {!loadError && index && !query.trim() && (
            <p className="search-empty">Type to search {index.length} pages across the docs, hackathons, community and changelog.</p>
          )}
          {!loadError && index && query.trim() && results.length === 0 && (
            <p className="search-empty">No results for &ldquo;{query}&rdquo;.</p>
          )}
          {results.map((hit, i) => (
            <Link
              key={hit.entry.url}
              href={hit.entry.url}
              className={`search-result${i === activeIndex ? " is-active" : ""}`}
              onMouseEnter={() => setActiveIndex(i)}
              onClick={onClose}
            >
              <span className="search-result-group">{hit.entry.group}</span>
              <span className="search-result-title">{hit.entry.title}</span>
              <span className="search-result-excerpt">{hit.excerpt}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  )
}
