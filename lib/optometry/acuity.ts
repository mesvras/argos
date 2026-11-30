import { formatDecimal } from "@/lib/format"

export type AcuityNotation = "snellen" | "decimal"

export type AcuityDistance = "longe" | "perto"

export type AcuityCorrection = "sc" | "cc"

export type AcuityEye = "OD" | "OE" | "AO"

export const SNELLEN_DENOMINATORS = [
  10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 100, 150, 200, 400,
] as const

export type SnellenDenominator = (typeof SNELLEN_DENOMINATORS)[number]

export function isSnellenDenominator(value: number): value is SnellenDenominator {
  return (SNELLEN_DENOMINATORS as readonly number[]).includes(value)
}

export function acuityToDecimal(denominator: SnellenDenominator): number {
  return 20 / denominator
}

export function formatAcuity(denominator: SnellenDenominator, notation: AcuityNotation): string {
  if (notation === "snellen") return `20/${denominator}`
  const decimal = acuityToDecimal(denominator)
  const digits = Math.abs(Math.round(decimal * 10) - decimal * 10) < 1e-9 ? 1 : 2
  return formatDecimal(decimal, digits)
}

export const ACUITY_LABELS = {
  eye: { OD: "OD", OE: "OE", AO: "AO" },
  distance: { longe: "Longe", perto: "Perto" },
  correction: { sc: "Sem correção", cc: "Com correção" },
} as const
