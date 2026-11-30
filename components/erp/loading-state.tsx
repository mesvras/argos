import { cn } from "@/lib/utils"

type LoadingStateProps = {
  variant?: "rows" | "block"
  rows?: number
  label?: string
  className?: string
}

function Bar({ className }: { className?: string }) {
  return <div className={cn("rounded-sm bg-surface-sunken motion-safe:animate-pulse", className)} />
}

function LoadingState({
  variant = "block",
  rows = 3,
  label = "Carregando",
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-slot="loading-state"
      className={cn("flex flex-col", className)}
    >
      <span className="sr-only">{label}</span>
      {variant === "rows" ? (
        Array.from({ length: rows }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="flex h-row items-center gap-4 border-b border-border px-3 last:border-b-0"
          >
            <Bar className="h-3 w-1/6" />
            <Bar className="h-3 w-1/3" />
            <Bar className="h-3 w-1/4" />
          </div>
        ))
      ) : (
        <div aria-hidden="true" className="flex flex-col gap-2 p-4">
          <Bar className="h-4 w-1/3" />
          <Bar className="h-3 w-2/3" />
          <Bar className="h-3 w-1/2" />
        </div>
      )}
    </div>
  )
}

export { LoadingState }
