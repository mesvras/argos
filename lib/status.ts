import {
  BanIcon,
  CalendarCheckIcon,
  CalendarClockIcon,
  CircleCheckIcon,
  CircleHelpIcon,
  FileCheckIcon,
  FileClockIcon,
  FilePenIcon,
  FileXIcon,
  StethoscopeIcon,
  UserXIcon,
  type LucideIcon,
} from "lucide-react"

export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger"

export type StatusDefinition = {
  label: string
  tone: StatusTone
  icon: LucideIcon
}

export const APPOINTMENT_STATUS = {
  scheduled: { label: "Agendada", tone: "neutral", icon: CalendarClockIcon },
  confirmed: { label: "Confirmada", tone: "info", icon: CalendarCheckIcon },
  in_progress: { label: "Em atendimento", tone: "info", icon: StethoscopeIcon },
  completed: { label: "Concluída", tone: "success", icon: CircleCheckIcon },
  no_show: { label: "Faltou", tone: "warning", icon: UserXIcon },
  cancelled: { label: "Cancelada", tone: "neutral", icon: BanIcon },
} as const satisfies Record<string, StatusDefinition>

export const DOCUMENT_STATUS = {
  draft: { label: "Rascunho", tone: "neutral", icon: FilePenIcon },
  pending_signature: { label: "Pendente de assinatura", tone: "warning", icon: FileClockIcon },
  issued: { label: "Emitido", tone: "success", icon: FileCheckIcon },
  cancelled: { label: "Cancelado", tone: "neutral", icon: FileXIcon },
} as const satisfies Record<string, StatusDefinition>

export const STATUS = {
  appointment: APPOINTMENT_STATUS,
  document: DOCUMENT_STATUS,
} as const

export type StatusDomain = keyof typeof STATUS

export type StatusKey<D extends StatusDomain> = keyof (typeof STATUS)[D]

export const UNKNOWN_STATUS: StatusDefinition = {
  label: "Desconhecido",
  tone: "neutral",
  icon: CircleHelpIcon,
}

export function getStatus<D extends StatusDomain>(
  domain: D,
  key: StatusKey<D> | (string & {}),
): StatusDefinition {
  const map: Record<string, StatusDefinition> = STATUS[domain]
  const name = String(key)
  return Object.hasOwn(map, name) ? map[name] : UNKNOWN_STATUS
}
