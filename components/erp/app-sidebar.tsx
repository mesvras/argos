"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { isActivePath, type NavItem } from "@/lib/navigation"
import { cn } from "@/lib/utils"

type AppSidebarProps = {
  items: NavItem[]
  collapsed: boolean
  onCollapsedChange: (collapsed: boolean) => void
}

function AppSidebar({ items, collapsed, onCollapsedChange }: AppSidebarProps) {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navegação principal"
      data-slot="app-sidebar"
      data-collapsed={collapsed || undefined}
      className={cn(
        "flex h-full shrink-0 flex-col border-r border-border bg-canvas transition-all duration-base ease-standard motion-reduce:transition-none",
        collapsed ? "w-sidebar-collapsed" : "w-sidebar",
      )}
    >
      <div
        className={cn(
          "flex h-header items-center border-b border-border px-3",
          collapsed && "justify-center px-0",
        )}
      >
        {collapsed ? null : <span className="text-md font-semibold text-text">Argos</span>}
      </div>

      <ul className="flex flex-1 flex-col gap-0.5 p-2">
        {items.map(({ href, label, icon: Icon }) => {
          const active = isActivePath(pathname, href)
          const link = (
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              aria-label={collapsed ? label : undefined}
              className={cn(
                "flex h-control items-center gap-2.5 rounded-md px-2.5 text-sm font-medium transition-colors duration-fast ease-standard",
                active
                  ? "bg-primary-subtle text-primary-subtle-fg"
                  : "text-text-muted hover:bg-surface-hover hover:text-text",
                collapsed && "justify-center px-0",
              )}
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              {collapsed ? null : label}
            </Link>
          )
          return (
            <li key={href}>
              {collapsed ? (
                <Tooltip>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="right" aria-hidden="true">
                    {label}
                  </TooltipContent>
                </Tooltip>
              ) : (
                link
              )}
            </li>
          )
        })}
      </ul>

      <div className={cn("border-t border-border p-2", collapsed && "flex justify-center")}>
        <Button
          variant="ghost"
          size={collapsed ? "icon" : "default"}
          aria-label={collapsed ? "Expandir menu" : undefined}
          className={cn(!collapsed && "w-full justify-start")}
          onClick={() => onCollapsedChange(!collapsed)}
        >
          {collapsed ? (
            <PanelLeftOpenIcon aria-hidden="true" />
          ) : (
            <PanelLeftCloseIcon aria-hidden="true" />
          )}
          {collapsed ? null : "Recolher menu"}
        </Button>
      </div>
    </nav>
  )
}

export { AppSidebar }
