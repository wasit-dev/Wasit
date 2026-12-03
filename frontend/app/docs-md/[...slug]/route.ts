import { allDocSlugs, resolveDocMarkdown } from "@/lib/content"

// The plain-markdown copy of every docs page: what "View as Markdown" opens and
// what "Copy page" copies. Served as text/plain so the browser shows it
// instead of downloading a .md file. Static: built once, like the pages.
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return allDocSlugs().map((slug) => ({ slug }))
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  const resolved = resolveDocMarkdown(slug)
  if (!resolved) return new Response("Not found", { status: 404 })
  // The masthead logo is page decoration, not content.
  const body = resolved.markdown.replace(/^!\[[^\]]*\]\([^)]*\)\s*\n+/, "").trim() + "\n"
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } })
}
