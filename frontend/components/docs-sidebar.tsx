"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { DOCS_NAV } from "@/lib/docs-nav"

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}

function pageHref(slug: string[]): string {
  return slug.length === 0 ? "/docs" : `/docs/${slug.join("/")}`
}

function isActivePage(pathname: string, slug: string[]): boolean {
  return pathname === pageHref(slug)
}

/**
 * The left nav: a fixed site map (unlike the right-hand DocsToc, which
 * rebuilds itself per page). A group's own row only ever expands or
 * collapses it — every actual page link is one level down, in
 * SidebarMenuSubButton, matching shadcn's sidebar-07 nav-main pattern.
 */
export function DocsSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()

  // Which groups are expanded. Seeded from whichever group holds the
  // page you land on; after that it's yours — navigating to a page in a
  // different group only ever adds an entry here, it never collapses a
  // group you opened yourself.
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    for (const entry of DOCS_NAV) {
      if (entry.kind === "group") {
        initial[entry.title] = entry.pages.some((p) => isActivePage(pathname, p.slug))
      }
    }
    return initial
  })

  // Tracks the pathname openGroups was last adjusted for. When the
  // route changes (navigating to a different docs page), this differs
  // from the fresh `pathname` on the very next render — React's
  // documented pattern for "adjust state when a prop changes" is to
  // compare and setState during render itself
  // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes),
  // not inside a useEffect, which needs an extra commit/re-render pass
  // and can cascade.
  const [lastPathname, setLastPathname] = React.useState(pathname)
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setOpenGroups((prev) => {
      let changed = false
      const next = { ...prev }
      for (const entry of DOCS_NAV) {
        if (
          entry.kind === "group" &&
          entry.pages.some((p) => isActivePage(pathname, p.slug)) &&
          !next[entry.title]
        ) {
          next[entry.title] = true
          changed = true
        }
      }
      return changed ? next : prev
    })
  }

  return (
    <Sidebar collapsible="icon" {...props}>
      {/* No sidebar-header brand button — the site-wide Nav (rendered
          above this sidebar in app/docs/layout.tsx) already carries the
          Wasit logo and a link back to "/", so this would only have
          duplicated it. */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Docs</SidebarGroupLabel>
          <SidebarMenu>
            {DOCS_NAV.map((entry) => {
              const Icon = entry.icon

              if (entry.kind === "link") {
                return (
                  <SidebarMenuItem key={entry.title}>
                    <SidebarMenuButton
                      asChild
                      tooltip={entry.title}
                      isActive={isActivePage(pathname, entry.page.slug)}
                    >
                      <Link href={pageHref(entry.page.slug)}>
                        <Icon />
                        <span>{entry.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              }

              const groupActive = entry.pages.some((p) => isActivePage(pathname, p.slug))

              return (
                <Collapsible
                  key={entry.title}
                  asChild
                  open={openGroups[entry.title] ?? false}
                  onOpenChange={(open) =>
                    setOpenGroups((prev) => ({ ...prev, [entry.title]: open }))
                  }
                  className="group/collapsible"
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton tooltip={entry.title} isActive={groupActive}>
                        <Icon />
                        <span>{entry.title}</span>
                        <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {entry.pages.map((page) => (
                          <SidebarMenuSubItem key={page.slug.join("/")}>
                            <SidebarMenuSubButton asChild isActive={isActivePage(pathname, page.slug)}>
                              <Link href={pageHref(page.slug)}>
                                <span>{page.title}</span>
                              </Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="X">
              <a href="https://x.com/wasithq" target="_blank" rel="noreferrer noopener">
                <XIcon />
                <span>X</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="GitHub">
              <a href="https://github.com/wasit-dev/wasit" target="_blank" rel="noreferrer noopener">
                <GitHubIcon />
                <span>GitHub</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
