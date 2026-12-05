import type { ReactNode } from "react"
import { InfoShell } from "@/components/InfoShell"

export default function Layout({ children }: { children: ReactNode }) {
  return <InfoShell>{children}</InfoShell>
}
