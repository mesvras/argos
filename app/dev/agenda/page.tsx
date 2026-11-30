import type { Metadata } from "next"
import { cookies } from "next/headers"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { AppShell } from "@/components/erp/app-shell"
import { LoadingState } from "@/components/erp/loading-state"
import { isSidebarCollapsed, SIDEBAR_COOKIE } from "@/lib/sidebar-cookie"

import { AgendaExample } from "./agenda-example"

export const metadata: Metadata = {
  title: "Exemplo de tela · Argos",
  robots: { index: false, follow: false },
}

async function Shell() {
  const collapsed = isSidebarCollapsed((await cookies()).get(SIDEBAR_COOKIE)?.value)
  return (
    <AppShell
      defaultCollapsed={collapsed}
      header={<span className="text-sm text-text-muted">Clínica exemplo</span>}
    >
      <AgendaExample />
    </AppShell>
  )
}

export default function AgendaExamplePage() {
  if (process.env.NODE_ENV === "production") notFound()
  return (
    <Suspense
      fallback={
        <div className="h-dvh bg-canvas p-6">
          <LoadingState label="Carregando" />
        </div>
      }
    >
      <Shell />
    </Suspense>
  )
}
