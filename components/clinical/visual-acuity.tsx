"use client"

import * as React from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useClinicSettings } from "@/lib/clinic-settings"
import {
  ACUITY_LABELS,
  formatAcuity,
  SNELLEN_DENOMINATORS,
  type AcuityCorrection,
  type AcuityDistance,
  type AcuityEye,
  type SnellenDenominator,
} from "@/lib/optometry/acuity"
import { cn } from "@/lib/utils"

type VisualAcuityProps = {
  eye: AcuityEye
  distance: AcuityDistance
  correction: AcuityCorrection
  value: SnellenDenominator | null
  className?: string
}

function acuityContext(eye: AcuityEye, distance: AcuityDistance, correction: AcuityCorrection) {
  return `${ACUITY_LABELS.eye[eye]} · ${ACUITY_LABELS.distance[distance]} · ${ACUITY_LABELS.correction[correction]}`
}

function VisualAcuity({ eye, distance, correction, value, className }: VisualAcuityProps) {
  const { acuityNotation } = useClinicSettings()
  return (
    <span data-slot="visual-acuity" className={cn("inline-flex items-baseline gap-2", className)}>
      <span className="text-xs text-text-muted">{acuityContext(eye, distance, correction)}</span>
      <span className="font-medium text-text">
        {value === null ? "Não medida" : formatAcuity(value, acuityNotation)}
      </span>
    </span>
  )
}

type VisualAcuitySelectProps = Omit<
  React.ComponentProps<typeof SelectTrigger>,
  "value" | "onChange"
> & {
  value: SnellenDenominator | null
  onValueChange: (value: SnellenDenominator) => void
}

function VisualAcuitySelect({
  value,
  onValueChange,
  className,
  ...props
}: VisualAcuitySelectProps) {
  const { acuityNotation } = useClinicSettings()
  return (
    <Select
      value={value === null ? undefined : String(value)}
      onValueChange={(next) => onValueChange(Number(next) as SnellenDenominator)}
    >
      <SelectTrigger className={cn("w-28", className)} {...props}>
        <SelectValue placeholder="—" />
      </SelectTrigger>
      <SelectContent>
        {SNELLEN_DENOMINATORS.map((denominator) => (
          <SelectItem key={denominator} value={String(denominator)}>
            {formatAcuity(denominator, acuityNotation)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export { VisualAcuity, VisualAcuitySelect }
