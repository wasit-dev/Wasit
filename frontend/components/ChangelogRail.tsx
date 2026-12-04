"use client"

import { useEffect, useState } from "react"

export type RailItem = { version: string; kind: "beta" | "stable" }

const LABEL = { beta: "Beta", stable: "Stable" } as const

/**
 * The right-hand "Release history" rail of /changelog: every version with a
 * Beta or Stable mark, a rule where the kind changes, and the version being
 * read in blue. Clicking one jumps to its card (#v<version>, so the address
 * can be shared). The version being read is worked out from what is on screen.
 */
export function ChangelogRail({ items }: { items: RailItem[] }) {
  const [active, setActive] = useState<string | null>(items[0]?.version ?? null)

  useEffect(() => {
    const cards = items
      .map((i) => document.getElementById(`v${i.version}`))
      .filter((el): el is HTMLElement => el !== null)
    // A card counts as being read while it crosses the band 20% below the top of the window.
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting)
        if (hit) setActive(hit.target.id.slice(1))
      },
      { rootMargin: "-20% 0px -70% 0px" },
    )
    cards.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [items])

  return (
    <nav className="cl-rail" aria-label="Release history">
      <p className="cl-rail-title">Release history</p>
      <ul>
        {items.map((item, i) => (
          <li key={item.version} className={i > 0 && items[i - 1].kind !== item.kind ? "has-rule" : undefined}>
            <a href={`#v${item.version}`} className={active === item.version ? "is-active" : undefined} aria-current={active === item.version ? "location" : undefined}>
              <span className={`cl-kind is-${item.kind}`}>{LABEL[item.kind]}</span>
              <span className="cl-ver">{item.version}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
