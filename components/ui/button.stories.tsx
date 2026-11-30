import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { PlusIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"

const meta = {
  title: "UI/Button",
  component: Button,
  args: { children: "Ação" },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "outline", "ghost", "danger-outline", "danger", "link"],
    },
    size: {
      control: "select",
      options: ["compact", "default", "comfortable", "icon", "icon-compact"],
    },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger-outline">
        <Trash2Icon />
        Excluir
      </Button>
      <Button variant="danger">Confirmar exclusão</Button>
      <Button variant="link">Link</Button>
      <Button disabled>Disabled</Button>
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="compact">Compact</Button>
      <Button>Default</Button>
      <Button size="comfortable">Comfortable</Button>
      <Button size="icon" variant="outline" aria-label="Adicionar">
        <PlusIcon />
      </Button>
    </div>
  ),
}
