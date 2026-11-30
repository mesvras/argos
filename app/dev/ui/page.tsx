import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ClinicalShowcase } from "./clinical-showcase"
import { UiShowcase } from "./showcase"

export const metadata: Metadata = {
  title: "Componentes · Argos",
  robots: { index: false, follow: false },
}

export default function UiPage() {
  if (process.env.NODE_ENV === "production") notFound()
  return (
    <>
      <UiShowcase />
      <ClinicalShowcase />
    </>
  )
}
