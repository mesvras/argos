import {
  CalendarDaysIcon,
  FileTextIcon,
  SettingsIcon,
  StethoscopeIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

export type NavItem = {
  href: string
  label: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/agenda", label: "Agenda", icon: CalendarDaysIcon },
  { href: "/pacientes", label: "Pacientes", icon: UsersIcon },
  { href: "/atendimentos", label: "Atendimentos", icon: StethoscopeIcon },
  { href: "/documentos", label: "Documentos", icon: FileTextIcon },
  { href: "/configuracoes", label: "Configurações", icon: SettingsIcon },
]

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`)
}
