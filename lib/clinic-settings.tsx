"use client"

import * as React from "react"

import type { AcuityNotation } from "@/lib/optometry/acuity"
import type { CylinderConvention } from "@/lib/optometry/refraction"

export type ClinicSettings = {
  cylinderConvention: CylinderConvention
  acuityNotation: AcuityNotation
}

export const DEFAULT_CLINIC_SETTINGS: ClinicSettings = {
  cylinderConvention: "minus",
  acuityNotation: "snellen",
}

const ClinicSettingsContext = React.createContext<ClinicSettings>(DEFAULT_CLINIC_SETTINGS)

export function ClinicSettingsProvider({
  settings,
  children,
}: {
  settings?: Partial<ClinicSettings>
  children: React.ReactNode
}) {
  const cylinderConvention =
    settings?.cylinderConvention ?? DEFAULT_CLINIC_SETTINGS.cylinderConvention
  const acuityNotation = settings?.acuityNotation ?? DEFAULT_CLINIC_SETTINGS.acuityNotation
  const value = React.useMemo(
    () => ({ cylinderConvention, acuityNotation }),
    [cylinderConvention, acuityNotation],
  )
  return <ClinicSettingsContext.Provider value={value}>{children}</ClinicSettingsContext.Provider>
}

export function useClinicSettings(): ClinicSettings {
  return React.useContext(ClinicSettingsContext)
}
