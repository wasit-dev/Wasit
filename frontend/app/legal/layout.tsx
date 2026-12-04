import type { ReactNode } from "react"
import { InfoShell } from "@/components/InfoShell"

/**
 * The legal pages are not developer docs, so they carry the homepage navbar
 * and the landing footer, like /changelog and /hackathon.
 */
export default function LegalLayout({ children }: { children: ReactNode }) {
  return <InfoShell>{children}</InfoShell>
}
