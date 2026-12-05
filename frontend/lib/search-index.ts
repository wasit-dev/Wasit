import { readFileSync } from "node:fs"
import { join } from "node:path"
import { readReleases } from "./changelog"
import { COMMUNITY_EVENTS, formatEventDate } from "./community"
import { allDocSlugs, markdownToPlainText, resolveDocMarkdown } from "./content"
import { findNavPage } from "./docs-nav"
import { HACKATHONS, formatDateRange } from "./hackathon"

export type SearchEntry = {
  title: string
  group: string
  url: string
  content: string
}

/**
 * Builds the site search index server-side. The docs come first; hackathons, community, the changelog and
 * the legal pages follow (see the helpers below). The original description of the docs part: every slug
 * allDocSlugs() enumerates, resolved to its markdown (same resolver the
 * page route itself uses, so the index can never list a page that
 * doesn't actually render) and reduced to plain text. Consumed by
 * app/docs/search-index.json/route.ts; re-run per request in dev
 * (cheap — the whole docs set is a few dozen short files) and once at
 * build time in production since the route is force-static.
 */
export function buildSearchIndex(): SearchEntry[] {
  const entries: SearchEntry[] = []

  for (const slug of allDocSlugs()) {
    const resolved = resolveDocMarkdown(slug)
    if (!resolved) continue

    const nav = findNavPage(slug)
    const group = nav?.group?.title ?? nav?.page.title ?? "Docs"

    entries.push({
      title: resolved.title,
      group,
      url: `/docs/${slug.join("/")}`,
      content: markdownToPlainText(resolved.markdown),
    })
  }

  return [...entries, ...hackathonEntries(), ...communityEntries(), ...changelogEntries(), ...legalEntries()]
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
const squash = (s: string) => s.replace(/\s+/g, " ").trim()

/** The hackathon hub, and for each hackathon its page and the sections of every tab, so a search lands on the right tab. */
function hackathonEntries(): SearchEntry[] {
  const out: SearchEntry[] = [
    {
      title: "Hackathons",
      group: "Hackathons",
      url: "/hackathon",
      content: squash(`Explore hackathons, build payment-enabled applications, and showcase what you have created with Wasit. ${HACKATHONS.map((h) => `${h.name}. ${h.tagline}`).join(" ")}`),
    },
  ]
  for (const h of HACKATHONS) {
    const base = `/hackathon/${h.slug}`
    const add = (title: string, tab: string, id: string | null, content: string) =>
      out.push({ title: `${h.name}: ${title}`, group: `Hackathons · ${tab[0].toUpperCase()}${tab.slice(1)}`, url: `${base}?tab=${tab}${id ? `#${id}` : ""}`, content: squash(content) })

    out.push({ title: h.name, group: "Hackathons", url: base, content: squash(`${h.tagline} ${h.summary} Hosted by ${h.host}. ${h.tech.join(" ")} ${h.tags.join(" ")}`) })
    add("Overview", "details", "overview", h.summary)
    add("Submission requirements", "details", "submission-requirements", h.steps.join(" "))
    add("Rules", "details", "rules", h.rules.join(" "))
    add("Prizes", "details", "prizes", h.prizePool ?? "The prize pool will be announced.")
    add("Key dates", "details", "key-dates", formatDateRange(h.starts, h.ends))
    add("Tracks", "details", "tracks", h.tracks.length ? h.tracks.map((t) => `${t.name} ${t.description}`).join(" ") : "Tracks have not been announced yet.")
    add("Hackathon support", "details", "hackathon-support", `${h.faq.map((f) => `${f.q} ${f.a}`).join(" ")} Ask in the Wasit Labs Telegram community, open an issue on GitHub, or reach us on X.`)
    if (h.winners.length) add("Winners", "winners", null, h.winners.map((w) => `${w.place} ${w.project} ${w.team}`).join(" "))
    if (h.showcase.length) add("Builds", "builds", null, h.showcase.map((b) => `${b.name} ${b.team} ${b.summary}`).join(" "))
    for (const g of h.ideas) add(g.group, "ideas", slugify(g.group), g.items.map((i) => `${i.title}. ${i.text}`).join(" "))
    for (const g of h.resources) add(g.group, "resources", slugify(g.group), `${g.intro ?? ""} ${g.links.map((l) => `${l.label} ${l.note}`).join(" ")}`)
  }
  return out
}

function communityEntries(): SearchEntry[] {
  const out: SearchEntry[] = [
    {
      title: "Community",
      group: "Community",
      url: "/community",
      content: "Connect beyond code. Meet developers, exchange ideas, and grow together through workshops, meetups, and community events hosted by Wasit Labs. Join us on Telegram.",
    },
  ]
  for (const e of COMMUNITY_EVENTS) {
    out.push({ title: e.name, group: "Community", url: e.url ?? "/community", content: squash(`${e.kind} ${e.tagline} ${formatEventDate(e.date)} ${e.place ?? ""} ${e.host}`) })
  }
  return out
}

/** One entry per release, from the same CHANGELOG.md the page shows. */
function changelogEntries(): SearchEntry[] {
  return readReleases().map((r) => ({
    title: `Wasit ${r.version}`,
    group: "Changelog",
    url: `/changelog#v${r.version}`,
    content: squash(`${r.dateLabel}. ${markdownToPlainText(r.body)}`),
  }))
}

const HTML_ENTITIES: Record<string, string> = { "&amp;": "&", "&ldquo;": "\u201c", "&rdquo;": "\u201d", "&rsquo;": "\u2019", "&lsquo;": "\u2018", "&nbsp;": " ", "&mdash;": "\u2014" }

/** Privacy and Terms, one entry per numbered section, read from the pages' own source so they cannot drift. */
function legalEntries(): SearchEntry[] {
  const out: SearchEntry[] = []
  for (const [name, title] of [["privacy", "Privacy Policy"], ["terms", "Terms of Service"]] as const) {
    let source = ""
    try {
      source = readFileSync(join(process.cwd(), "app", "legal", name, "page.tsx"), "utf-8")
    } catch {
      continue
    }
    const article = source.slice(source.indexOf("<article"), source.indexOf("</article>"))
    const re = /<h2 id="([^"]+)">([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2 id=|$)/g
    for (const m of article.matchAll(re)) {
      const plain = (jsx: string) =>
        squash(
          jsx
            .replace(/\{" "\}/g, " ")
            .replace(/\{[^{}]*\}/g, " ")
            .replace(/<[^>]+>/g, " ")
            .replace(/&[a-z]+;/g, (e) => HTML_ENTITIES[e] ?? " "),
        )
      out.push({ title: `${title}: ${plain(m[2]).replace(/^\d+\.\s*/, "")}`, group: "Legal", url: `/legal/${name}#${m[1]}`, content: plain(m[3]) })
    }
  }
  return out
}
