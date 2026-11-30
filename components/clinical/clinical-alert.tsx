import * as React from "react"
import { InfoIcon, OctagonAlertIcon, TriangleAlertIcon } from "lucide-react"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

type ClinicalAlertLevel = "critical" | "caution" | "info"

const LEVELS = {
  critical: { icon: OctagonAlertIcon, role: "alert", prefix: "Alerta crítico" },
  caution: { icon: TriangleAlertIcon, role: "status", prefix: "Atenção" },
  info: { icon: InfoIcon, role: "status", prefix: "Informação" },
} as const

const alertVariants = cva("flex gap-2.5 rounded-md border p-3 text-sm", {
  variants: {
    level: {
      critical:
        "border-clinical-critical-border bg-clinical-critical-subtle text-clinical-critical-subtle-fg",
      caution:
        "border-clinical-caution-border bg-clinical-caution-subtle text-clinical-caution-subtle-fg",
      info: "border-info-border bg-info-subtle text-info-subtle-fg",
    },
  },
})

type ClinicalAlertProps = Omit<React.ComponentProps<"div">, "title"> & {
  level: ClinicalAlertLevel
  title: React.ReactNode
}

function ClinicalAlert({ level, title, children, className, ...props }: ClinicalAlertProps) {
  const { icon: Icon, role, prefix } = LEVELS[level]
  return (
    <div
      role={role}
      data-slot="clinical-alert"
      data-level={level}
      className={cn(alertVariants({ level }), className)}
      {...props}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-col gap-0.5">
        <p className="font-semibold">
          <span className="sr-only">{prefix}: </span>
          {title}
        </p>
        {children ? <div>{children}</div> : null}
      </div>
    </div>
  )
}

export { ClinicalAlert, type ClinicalAlertLevel }
