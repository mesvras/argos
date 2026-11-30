"use client"

import * as React from "react"

import { AppSidebar } from "@/components/erp/app-sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { NAV_ITEMS } from "@/lib/navigation"
import { sidebarCookie } from "@/lib/sidebar-cookie"

type AppShellProps = {
  defaultCollapsed?: boolean
  header?: React.ReactNode
  children: React.ReactNode
}

const MAIN_ID = "conteudo"

function AppShell({ defaultCollapsed = false, header, children }: AppShellProps) {
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed)

  function changeCollapsed(next: boolean) {
    setCollapsed(next)
    document.cookie = sidebarCookie(next, window.location.protocol === "https:")
  }

  return (
    <TooltipProvider>
      <a
        href={`#${MAIN_ID}`}
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:text-text focus:shadow-popover"
      >
        Pular para o conteúdo
      </a>
      <div data-slot="app-shell" className="flex h-dvh bg-canvas">
        <AppSidebar items={NAV_ITEMS} collapsed={collapsed} onCollapsedChange={changeCollapsed} />
        <div className="flex min-w-0 flex-1 flex-col">
          {header ? (
            <header className="flex h-header shrink-0 items-center border-b border-border bg-surface px-6">
              {header}
            </header>
          ) : null}
          <main id={MAIN_ID} tabIndex={-1} className="flex-1 overflow-y-auto focus:outline-none">
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  )
}

export { AppShell }
