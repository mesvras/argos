import { render, screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import {
  ClinicSettingsProvider,
  DEFAULT_CLINIC_SETTINGS,
  useClinicSettings,
} from "@/lib/clinic-settings"

function Show() {
  const settings = useClinicSettings()
  return <span>{`${settings.cylinderConvention}|${settings.acuityNotation}`}</span>
}

describe("ClinicSettingsProvider", () => {
  test("sem configuração usa os padrões", () => {
    render(<Show />)
    expect(
      screen.getByText(
        `${DEFAULT_CLINIC_SETTINGS.cylinderConvention}|${DEFAULT_CLINIC_SETTINGS.acuityNotation}`,
      ),
    ).toBeInTheDocument()
  })

  test("aplica a configuração da clínica", () => {
    render(
      <ClinicSettingsProvider settings={{ cylinderConvention: "plus", acuityNotation: "decimal" }}>
        <Show />
      </ClinicSettingsProvider>,
    )
    expect(screen.getByText("plus|decimal")).toBeInTheDocument()
  })

  test("campo undefined vindo da API não apaga o padrão", () => {
    render(
      <ClinicSettingsProvider
        settings={{ cylinderConvention: undefined, acuityNotation: "decimal" }}
      >
        <Show />
      </ClinicSettingsProvider>,
    )
    expect(screen.getByText("minus|decimal")).toBeInTheDocument()
  })
})
