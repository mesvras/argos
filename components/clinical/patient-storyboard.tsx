"use client"

import * as React from "react"
import { OctagonAlertIcon, TriangleAlertIcon } from "lucide-react"

import { useClinicSettings } from "@/lib/clinic-settings"
import { formatDate } from "@/lib/format"
import {
  formatAddition,
  formatAxis,
  formatCylinder,
  formatSphere,
  toConvention,
  type Eye,
  type Refraction,
} from "@/lib/optometry/refraction"
import { cn } from "@/lib/utils"

type PatientSummary = {
  socialName?: string | null
  legalName: string
  age: number
  sex: string
  recordNumber: string
  insurance?: { name: string; card: string } | null
}

type CautionAlert = { id: string; text: string }

type PatientStoryboardProps = {
  patient: PatientSummary
  allergies: string[] | null
  alerts?: CautionAlert[]
  lastRefraction?: Record<Eye, Refraction> | null
  lastExamDate?: string | null
  className?: string
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="text-xs font-medium tracking-wide text-text-muted uppercase">{title}</h3>
      {children}
    </section>
  )
}

function Allergies({ allergies }: { allergies: string[] | null }) {
  if (allergies === null) {
    return (
      <div className="flex items-center gap-2 rounded-md border border-clinical-caution-border bg-clinical-caution-subtle px-2.5 py-2 text-sm text-clinical-caution-subtle-fg">
        <TriangleAlertIcon aria-hidden="true" className="size-4 shrink-0" />
        <span>Alergias: não informado</span>
      </div>
    )
  }
  if (allergies.length === 0) {
    return <p className="text-sm text-text">Nenhuma alergia conhecida</p>
  }
  return (
    <div className="flex gap-2 rounded-md border border-clinical-critical-border bg-clinical-critical-subtle px-2.5 py-2 text-sm text-clinical-critical-subtle-fg">
      <OctagonAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div>
        <span className="sr-only">Alergias: </span>
        <ul className="flex flex-col gap-0.5 font-medium">
          {allergies.map((allergy) => (
            <li key={allergy}>{allergy}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function RefractionSummary({ refraction }: { refraction: Record<Eye, Refraction> }) {
  const { cylinderConvention } = useClinicSettings()
  return (
    <dl className="flex flex-col gap-1 text-sm">
      {(["OD", "OE"] as const).map((eye) => {
        const rx = toConvention(refraction[eye], cylinderConvention)
        const parts = [
          formatSphere(rx.sphere),
          rx.cylinder ? `${formatCylinder(rx.cylinder)} × ${formatAxis(rx.axis)}` : "",
          rx.addition ? `Ad ${formatAddition(rx.addition)}` : "",
        ].filter(Boolean)
        return (
          <div key={eye} className="flex gap-3">
            <dt className="w-6 font-semibold text-text">{eye}</dt>
            <dd className="text-text">{parts.length > 0 ? parts.join(" ") : "—"}</dd>
          </div>
        )
      })}
    </dl>
  )
}

function PatientStoryboard({
  patient,
  allergies,
  alerts = [],
  lastRefraction,
  lastExamDate,
  className,
}: PatientStoryboardProps) {
  const displayName = patient.socialName || patient.legalName

  return (
    <aside
      aria-label="Resumo do paciente"
      data-slot="patient-storyboard"
      className={cn(
        "flex w-full flex-col gap-4 border-b border-border bg-surface p-4 lg:h-full lg:w-storyboard lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-b-0",
        className,
      )}
    >
      <header className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-text">{displayName}</h2>
        {patient.socialName ? (
          <p className="text-sm text-text-muted">
            <span className="sr-only">Nome de registro: </span>
            {patient.legalName}
          </p>
        ) : null}
        <p className="flex flex-wrap gap-x-2 text-sm text-text-muted">
          <span>{patient.age} anos</span>
          <span aria-hidden="true">·</span>
          <span>{patient.sex}</span>
          <span aria-hidden="true">·</span>
          <span>
            <span className="sr-only">Prontuário </span>
            <span className="font-mono">{patient.recordNumber}</span>
          </span>
        </p>
        {patient.insurance ? (
          <p className="text-sm text-text-muted">
            {patient.insurance.name} · <span className="font-mono">{patient.insurance.card}</span>
          </p>
        ) : null}
      </header>

      <Section title="Alergias">
        <Allergies allergies={allergies} />
      </Section>

      {alerts.length > 0 ? (
        <Section title="Atenção">
          <ul className="flex flex-col gap-1.5">
            {alerts.map((alert) => (
              <li
                key={alert.id}
                className="flex items-start gap-2 rounded-md border border-clinical-caution-border bg-clinical-caution-subtle px-2.5 py-2 text-sm text-clinical-caution-subtle-fg"
              >
                <TriangleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                {alert.text}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title="Última refração">
        {lastRefraction ? (
          <RefractionSummary refraction={lastRefraction} />
        ) : (
          <p className="text-sm text-text-muted">Sem refração registrada</p>
        )}
        <p className="text-xs text-text-muted">
          Último exame: {lastExamDate ? formatDate(lastExamDate) : "não realizado"}
        </p>
      </Section>
    </aside>
  )
}

export { PatientStoryboard, type PatientSummary }
