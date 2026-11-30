import { OctagonAlertIcon } from "lucide-react"

import { formatDecimal } from "@/lib/format"
import { cn } from "@/lib/utils"

type Range = { min: number; max: number }

type ResultValueProps = {
  value: number
  unit: string
  range: Range
  critical?: Partial<Range>
  fractionDigits?: number
  className?: string
}

type Assessment = "normal" | "high" | "low"

function assess(value: number, range: Range): Assessment {
  if (value > range.max) return "high"
  if (value < range.min) return "low"
  return "normal"
}

function isCritical(value: number, critical?: Partial<Range>): boolean {
  if (!critical) return false
  return (
    (critical.max !== undefined && value >= critical.max) ||
    (critical.min !== undefined && value <= critical.min)
  )
}

function ResultValue({
  value,
  unit,
  range,
  critical,
  fractionDigits = 0,
  className,
}: ResultValueProps) {
  const assessment = assess(value, range)
  const criticalValue = isCritical(value, critical)
  const fmt = (n: number) => formatDecimal(n, fractionDigits)

  return (
    <span
      data-slot="result-value"
      data-assessment={criticalValue ? "critical" : assessment}
      className={cn("inline-flex items-baseline gap-1.5 whitespace-nowrap", className)}
    >
      <span
        className={cn(
          "inline-flex items-baseline gap-1 font-medium",
          assessment !== "normal" && "text-danger-text",
          criticalValue && "text-clinical-critical-text",
        )}
      >
        {criticalValue ? (
          <OctagonAlertIcon aria-hidden="true" className="size-3.5 self-center" />
        ) : null}
        {fmt(value)}
        {" "}
        {unit}
        {assessment !== "normal" ? (
          <span>
            <span aria-hidden="true">{assessment === "high" ? "↑" : "↓"}</span>{" "}
            {criticalValue ? "Crítico" : assessment === "high" ? "Alto" : "Baixo"}
          </span>
        ) : null}
      </span>
      <span className="text-xs text-text-muted">
        (ref. {fmt(range.min)}–{fmt(range.max)})
      </span>
    </span>
  )
}

export { ResultValue }
