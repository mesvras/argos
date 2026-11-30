import { toast } from "sonner"

export const NOTIFY_MESSAGES = {
  saved: "Alterações salvas",
  created: "Registro criado",
  deleted: "Registro excluído",
  copied: "Copiado",
  documentIssued: "Documento emitido",
  documentCancelled: "Documento cancelado",
  appointmentScheduled: "Consulta agendada",
  appointmentCancelled: "Consulta cancelada",
  saveFailed: "Não foi possível salvar. Tente de novo.",
  loadFailed: "Não foi possível carregar os dados.",
  networkError: "Sem conexão com o servidor.",
  sessionExpired: "Sessão expirada. Entre de novo.",
} as const

export type NotifyMessage = keyof typeof NOTIFY_MESSAGES

export const notify = {
  success: (message: NotifyMessage) => toast.success(NOTIFY_MESSAGES[message]),
  info: (message: NotifyMessage) => toast.info(NOTIFY_MESSAGES[message]),
  warning: (message: NotifyMessage) => toast.warning(NOTIFY_MESSAGES[message]),
  error: (message: NotifyMessage) => toast.error(NOTIFY_MESSAGES[message]),
}
