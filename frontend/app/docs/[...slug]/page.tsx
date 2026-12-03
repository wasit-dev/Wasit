import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { DocsArticle } from "@/components/docs-article"
import { DocsCards } from "@/components/docs-cards"
import { AiIntegrations } from "@/components/ai-integrations"
import { allDocSlugs, getAiIntegrations, resolveDocMarkdown } from "@/lib/content"

type Params = { params: Promise<{ slug: string[] }> }

export function generateStaticParams() {
  return allDocSlugs().map((slug) => ({ slug }))
}

export function generateMetadata(): Metadata {
  // Every page on the site shares one short tab title ("Wasit") rather
  // than a per-page one — see app/layout.tsx and the legal pages for the
  // same choice. Kept as its own function
  // (rather than just relying on the root layout's default) so a
  // future per-page title is a one-line change here, not a new export.
  return { title: "Wasit" }
}

export default async function DocsSlugPage({ params }: Params) {
  const { slug } = await params
  const resolved = resolveDocMarkdown(slug)
  if (!resolved) notFound()
  // Overview -> Wasit is the docs' front door as well as its first
  // sidebar entry, so the card index of every other section renders
  // underneath it. /docs redirects here rather than repeating it.
  const isFrontDoor = slug[0] === "overview" && slug[1] === "wasit"

  if (slug[0] === "mcp" && slug[1] === "ai-integrations") {
    // Laid out as one card with a tab per client, not as flowing Markdown.
    const tocTabs = (getAiIntegrations()?.tabs ?? []).map((t) => ({ id: t.id, text: t.name }))
    return (
      <DocsArticle markdown="" slug={slug} tocTabs={tocTabs}>
        <AiIntegrations />
      </DocsArticle>
    )
  }

  return (
    <DocsArticle markdown={resolved.markdown} slug={slug}>
      {isFrontDoor ? <DocsCards /> : null}
    </DocsArticle>
  )
}
