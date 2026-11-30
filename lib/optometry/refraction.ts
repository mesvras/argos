import { formatDecimal, formatWithUnit, MINUS_SIGN } from "@/lib/format"

export type Eye = "OD" | "OE"

export type CylinderConvention = "minus" | "plus"

export type Refraction = {
  sphere: number | null
  cylinder: number | null
  axis: number | null
  addition: number | null
}

export const DIOPTER_STEP = 0.25

export const LIMITS = {
  sphere: { min: -30, max: 30 },
  cylinder: { min: -10, max: 10 },
  addition: { min: 0.25, max: 4 },
  axis: { min: 1, max: 180 },
} as const

export type ParseResult = { ok: true; value: number | null } | { ok: false; error: string }

const PLANO = /^(plano|pl)$/i

const DASHES = /[\u2212\u2010\u2011\u2012\u2013\u2014]/g

export function parseDiopter(text: string): ParseResult {
  const raw = text.replace(/\s+/g, "").replace(DASHES, "-").replaceAll(",", ".")
  if (raw === "") return { ok: true, value: null }
  if (PLANO.test(raw)) return { ok: true, value: 0 }
  if (!/^[+-]?(\d{1,2}(\.\d{0,2})?|\.\d{1,2})$/.test(raw))
    return { ok: false, error: "Valor inválido" }
  const value = Number(raw)
  if (!isOnStep(value)) return { ok: false, error: "Use passos de 0,25" }
  return { ok: true, value: value === 0 ? 0 : value }
}

export function parseAxis(text: string): ParseResult {
  const raw = text.replace(/\s+/g, "").replace(/°$/, "")
  if (raw === "") return { ok: true, value: null }
  if (!/^-?\d+([.,]\d+)?$/.test(raw)) return { ok: false, error: "Eixo inválido" }
  if (!/^\d{1,3}$/.test(raw)) return { ok: false, error: "Eixo entre 1 e 180, inteiro" }
  const value = Number(raw)
  if (value === 0) return { ok: true, value: 180 }
  if (value < LIMITS.axis.min || value > LIMITS.axis.max) {
    return { ok: false, error: "Eixo entre 1 e 180" }
  }
  return { ok: true, value }
}

export const MILLIMETER_LIMITS = {
  dnp: { min: 20, max: 40 },
  height: { min: 10, max: 40 },
} as const

export function parseMillimeters(text: string, limits: { min: number; max: number }): ParseResult {
  const raw = text.replace(/\s+/g, "").replace(/mm$/i, "").replaceAll(",", ".")
  if (raw === "") return { ok: true, value: null }
  if (!/^\d{1,2}(\.\d?)?$/.test(raw)) return { ok: false, error: "Valor inválido" }
  const value = Number(raw)
  if (value < limits.min || value > limits.max) {
    return { ok: false, error: `Entre ${limits.min} e ${limits.max} mm` }
  }
  return { ok: true, value }
}

export function isOnStep(value: number): boolean {
  return Number.isInteger(Math.round(value * 1e6) / 1e6 / DIOPTER_STEP)
}

function signed(value: number): string {
  const text = formatDecimal(Math.abs(value), 2)
  return value < 0 ? `${MINUS_SIGN}${text}` : `+${text}`
}

export function formatSphere(value: number | null): string {
  if (value === null) return ""
  return value === 0 ? "Plano" : signed(value)
}

export function formatCylinder(value: number | null): string {
  if (value === null || value === 0) return ""
  return signed(value)
}

export function formatAddition(value: number | null): string {
  if (value === null || value === 0) return ""
  return signed(value)
}

export function formatAxis(value: number | null): string {
  return value === null ? "" : `${normalizeAxis(value)}°`
}

export function formatMillimeters(value: number | null): string {
  return value === null ? "" : formatWithUnit(value, "mm", 1)
}

export function normalizeAxis(axis: number): number {
  const a = ((Math.round(axis) % 180) + 180) % 180
  return a === 0 ? 180 : a
}

export function transpose(rx: Refraction): Refraction {
  if (rx.cylinder === null || rx.cylinder === 0) return rx
  return {
    ...rx,
    sphere: (rx.sphere ?? 0) + rx.cylinder,
    cylinder: -rx.cylinder,
    axis: rx.axis === null ? null : normalizeAxis(rx.axis + 90),
  }
}

export function cylinderConventionOf(rx: Refraction): CylinderConvention | null {
  if (rx.cylinder === null || rx.cylinder === 0) return null
  return rx.cylinder < 0 ? "minus" : "plus"
}

export function toCanonical(rx: Refraction): Refraction {
  return cylinderConventionOf(rx) === "plus" ? transpose(rx) : rx
}

export function toConvention(rx: Refraction, convention: CylinderConvention): Refraction {
  const current = cylinderConventionOf(rx)
  return current !== null && current !== convention ? transpose(rx) : rx
}

export type RefractionField = keyof Refraction

export type RefractionIssue = { field: RefractionField; message: string }

function inRange(value: number, { min, max }: { min: number; max: number }): boolean {
  return value >= min && value <= max
}

export function validateRefraction(rx: Refraction): RefractionIssue[] {
  const issues = validateFields(rx)
  const sphereOk = !issues.some((issue) => issue.field === "sphere")
  const canonicalSphere = toCanonical(rx).sphere
  if (sphereOk && canonicalSphere !== null && !inRange(canonicalSphere, LIMITS.sphere)) {
    issues.push({ field: "sphere", message: "Esfera fora da faixa após transposição" })
  }
  return issues
}

function validateFields(rx: Refraction): RefractionIssue[] {
  const issues: RefractionIssue[] = []
  const hasCylinder = rx.cylinder !== null && rx.cylinder !== 0

  for (const field of ["sphere", "cylinder", "addition"] as const) {
    const value = rx[field]
    if (value === null) continue
    if (!isOnStep(value)) issues.push({ field, message: "Use passos de 0,25" })
    else if (field !== "addition" || value !== 0) {
      if (!inRange(value, LIMITS[field])) issues.push({ field, message: "Fora da faixa permitida" })
    }
  }

  if (hasCylinder && rx.axis === null)
    issues.push({ field: "axis", message: "Informe o eixo do cilindro" })
  else if (!hasCylinder && rx.axis !== null)
    issues.push({ field: "axis", message: "Eixo sem cilindro" })
  else if (rx.axis !== null && (!Number.isInteger(rx.axis) || !inRange(rx.axis, LIMITS.axis))) {
    issues.push({ field: "axis", message: "Eixo entre 1 e 180" })
  }

  return issues
}
