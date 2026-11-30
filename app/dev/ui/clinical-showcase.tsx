"use client"

import * as React from "react"

import { ClinicalAlert } from "@/components/clinical/clinical-alert"
import { PatientStoryboard } from "@/components/clinical/patient-storyboard"
import {
  RefractionGrid,
  type RefractionChangeMeta,
  type RefractionGridValue,
} from "@/components/clinical/refraction-grid"
import { ResultValue } from "@/components/clinical/result-value"
import { StatusBadge } from "@/components/clinical/status-badge"
import { VisualAcuity } from "@/components/clinical/visual-acuity"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ClinicSettingsProvider, type ClinicSettings } from "@/lib/clinic-settings"
import { APPOINTMENT_STATUS, DOCUMENT_STATUS } from "@/lib/status"

const emptyRow = {
  sphere: null,
  cylinder: null,
  axis: null,
  addition: null,
  dnp: null,
  height: null,
  acuity: null,
}

const sample: RefractionGridValue = {
  OD: {
    ...emptyRow,
    sphere: -1.25,
    cylinder: -0.5,
    axis: 90,
    addition: 2,
    dnp: 31.5,
    height: 18,
    acuity: 20,
  },
  OE: { ...emptyRow, sphere: 0, addition: 2, dnp: 32, height: 18, acuity: 25 },
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold text-text">{title}</h2>
      {children}
    </section>
  )
}

export function ClinicalShowcase() {
  const [settings, setSettings] = React.useState<ClinicSettings>({
    cylinderConvention: "minus",
    acuityNotation: "snellen",
  })
  const [output, setOutput] = React.useState<{
    value: RefractionGridValue
    meta: RefractionChangeMeta
  } | null>(null)

  return (
    <ClinicSettingsProvider settings={settings}>
      <div className="mx-auto flex max-w-4xl flex-col gap-10 p-8 pt-0">
        <header className="flex flex-col gap-3 border-t border-border pt-10">
          <h1 className="text-2xl font-semibold text-text">Componentes clínicos</h1>
          <div className="flex flex-wrap gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="convention">Convenção do cilindro</Label>
              <Select
                value={settings.cylinderConvention}
                onValueChange={(v) =>
                  setSettings((s) => ({
                    ...s,
                    cylinderConvention: v as ClinicSettings["cylinderConvention"],
                  }))
                }
              >
                <SelectTrigger id="convention" className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="minus">Cilindro negativo</SelectItem>
                  <SelectItem value="plus">Cilindro positivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="notation">Notação de AV</Label>
              <Select
                value={settings.acuityNotation}
                onValueChange={(v) =>
                  setSettings((s) => ({
                    ...s,
                    acuityNotation: v as ClinicSettings["acuityNotation"],
                  }))
                }
              >
                <SelectTrigger id="notation" className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="snellen">Snellen (20/20)</SelectItem>
                  <SelectItem value="decimal">Decimal (1,0)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </header>

        <Section title="StatusBadge">
          <div className="flex flex-wrap gap-2">
            {Object.keys(APPOINTMENT_STATUS).map((key) => (
              <StatusBadge key={key} domain="appointment" status={key} />
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(DOCUMENT_STATUS).map((key) => (
              <StatusBadge key={key} domain="document" status={key} />
            ))}
          </div>
        </Section>

        <Section title="ClinicalAlert">
          <ClinicalAlert level="critical" title="Alergia a tropicamida">
            Não usar colírio midriático sem confirmação.
          </ClinicalAlert>
          <ClinicalAlert level="caution" title="Lente de contato com reavaliação vencida" />
          <ClinicalAlert level="info" title="Retorno agendado em 30 dias" />
        </Section>

        <Section title="ResultValue e VisualAcuity">
          <div className="flex flex-col gap-2 text-sm">
            <ResultValue value={16} unit="mmHg" range={{ min: 10, max: 21 }} />
            <ResultValue value={24} unit="mmHg" range={{ min: 10, max: 21 }} />
            <ResultValue
              value={32}
              unit="mmHg"
              range={{ min: 10, max: 21 }}
              critical={{ max: 30 }}
            />
            <VisualAcuity eye="OD" distance="longe" correction="cc" value={20} />
            <VisualAcuity eye="OE" distance="perto" correction="sc" value={40} />
          </div>
        </Section>

        <Section title="RefractionGrid">
          <RefractionGrid
            mode="view"
            caption="Refração final"
            value={sample}
            columns={["sphere", "cylinder", "axis", "addition", "dnp", "height", "acuity"]}
          />
          <RefractionGrid
            key={settings.cylinderConvention}
            mode="edit"
            caption="Refração em edição"
            columns={["sphere", "cylinder", "axis", "addition", "acuity"]}
            onChange={(value, meta) => setOutput({ value, meta })}
          />
          <pre className="overflow-x-auto rounded-md border border-border bg-surface-sunken p-3 font-mono text-xs text-text">
            {output ? JSON.stringify(output, null, 2) : "Saída canônica aparece aqui"}
          </pre>
        </Section>

        <Section title="PatientStoryboard">
          <div className="flex h-96 overflow-hidden rounded-lg border border-border">
            <PatientStoryboard
              patient={{
                legalName: "Maria Aparecida Silva",
                socialName: "Mia Silva",
                age: 34,
                sex: "Feminino",
                recordNumber: "0001-OIl",
                insurance: { name: "Unimed", card: "0 123 456789 00-1" },
              }}
              allergies={["Tropicamida", "Fenilefrina"]}
              alerts={[
                { id: "a", text: "Gestante" },
                { id: "b", text: "Reavaliação de lente de contato vencida" },
              ]}
              lastRefraction={{ OD: sample.OD, OE: sample.OE }}
              lastExamDate="2026-03-01"
            />
            <div className="flex-1 bg-canvas p-4 text-sm text-text-muted">Área da tela</div>
          </div>
        </Section>
      </div>
    </ClinicSettingsProvider>
  )
}
