import { CircleAlertIcon, RotateCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ErrorStateProps = {
  /** Texto fixo da interface. Nunca repassar error.message nem resposta da API. */
  title?: string
  description?: string
  onRetry?: () => void
  reference?: string
  className?: string
}

function ErrorState({
  title = "Não foi possível carregar os dados",
  description = "Verifique a conexão e tente de novo. Se o problema continuar, informe o código abaixo ao suporte.",
  onRetry,
  reference,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      data-slot="error-state"
      className={cn("flex flex-col items-center gap-2 px-4 py-10 text-center", className)}
    >
      <CircleAlertIcon aria-hidden="true" className="size-6 text-danger-text" />
      <p className="text-md font-semibold text-text">{title}</p>
      <p className="max-w-sm text-sm text-text-muted">{description}</p>
      {reference ? (
        <p className="text-xs text-text-muted">
          Código: <span className="font-mono">{reference}</span>
        </p>
      ) : null}
      {onRetry ? (
        <Button variant="outline" size="compact" className="mt-2" onClick={onRetry}>
          <RotateCwIcon aria-hidden="true" />
          Tentar de novo
        </Button>
      ) : null}
    </div>
  )
}

export { ErrorState }
