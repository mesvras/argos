import type { Decorator, Preview } from "@storybook/nextjs-vite"
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css"
import "@fontsource-variable/atkinson-hyperlegible-mono/wght.css"
import "../app/globals.css"

import { TooltipProvider } from "@/components/ui/tooltip"
import { ClinicSettingsProvider, type ClinicSettings } from "@/lib/clinic-settings"

const withProviders: Decorator = (Story, context) => (
  <ClinicSettingsProvider
    settings={{
      cylinderConvention: context.globals
        .cylinderConvention as ClinicSettings["cylinderConvention"],
      acuityNotation: context.globals.acuityNotation as ClinicSettings["acuityNotation"],
    }}
  >
    <TooltipProvider>
      <Story />
    </TooltipProvider>
  </ClinicSettingsProvider>
)

const preview: Preview = {
  tags: ["autodocs"],
  decorators: [withProviders],
  globalTypes: {
    cylinderConvention: {
      description: "Convenção do cilindro da clínica",
      toolbar: {
        title: "Cilindro",
        icon: "transfer",
        items: [
          { value: "minus", title: "Cilindro negativo" },
          { value: "plus", title: "Cilindro positivo" },
        ],
        dynamicTitle: true,
      },
    },
    acuityNotation: {
      description: "Notação de acuidade visual da clínica",
      toolbar: {
        title: "AV",
        icon: "eye",
        items: [
          { value: "snellen", title: "Snellen (20/20)" },
          { value: "decimal", title: "Decimal (1,0)" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { cylinderConvention: "minus", acuityNotation: "snellen" },
  parameters: {
    layout: "padded",
    a11y: { test: "error" },
    backgrounds: { disable: true },
    controls: { expanded: true },
  },
}

export default preview
