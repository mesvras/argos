"use client"

import * as React from "react"
import { PlusIcon, Trash2Icon, SettingsIcon } from "lucide-react"
import { notify } from "@/lib/notify"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Combobox } from "@/components/ui/combobox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Toaster } from "@/components/ui/sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const lensTypes = [
  { value: "monofocal", label: "Monofocal" },
  { value: "bifocal", label: "Bifocal" },
  { value: "multifocal", label: "Multifocal" },
  { value: "ocupacional", label: "Ocupacional" },
]

const appointments = [
  { id: "a1", time: "08:30", room: "Sala 1", status: "Confirmada" },
  { id: "a2", time: "09:15", room: "Sala 2", status: "Agendada" },
  { id: "a3", time: "10:00", room: "Sala 1", status: "Concluída" },
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold text-text">{title}</h2>
      {children}
    </section>
  )
}

export function UiShowcase() {
  const [lens, setLens] = React.useState<string>()
  const [selected, setSelected] = React.useState<string[]>(["a2"])

  return (
    <TooltipProvider>
      <main className="mx-auto flex max-w-4xl flex-col gap-10 bg-canvas p-8">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-text">Componentes base</h1>
          <p className="text-text-muted">
            Referência visual de components/ui. Indisponível em produção.
          </p>
        </header>

        <Section title="Button">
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
          <div className="flex flex-wrap items-center gap-2">
            <Button size="compact">Compact</Button>
            <Button>Default</Button>
            <Button size="comfortable">Comfortable</Button>
            <Button size="icon" variant="outline" aria-label="Adicionar">
              <PlusIcon />
            </Button>
            <Button size="icon-compact" variant="ghost" aria-label="Configurações">
              <SettingsIcon />
            </Button>
          </div>
        </Section>

        <Section title="Campos">
          <div className="grid max-w-xl grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Nome</Label>
              <Input id="name" placeholder="Nome completo" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="invalid">Campo com erro</Label>
              <Input id="invalid" aria-invalid defaultValue="abc" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="disabled">Desabilitado</Label>
              <Input id="disabled" disabled defaultValue="Somente leitura" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="room">Sala</Label>
              <Select>
                <SelectTrigger id="room" className="w-full">
                  <SelectValue placeholder="Selecione a sala" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Sala 1</SelectItem>
                  <SelectItem value="2">Sala 2</SelectItem>
                  <SelectItem value="3">Sala 3</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lens">Tipo de lente</Label>
              <Combobox
                id="lens"
                options={lensTypes}
                value={lens}
                onValueChange={setLens}
                placeholder="Selecione o tipo"
              />
            </div>
            <div className="flex items-center gap-2 self-end pb-2">
              <Checkbox id="contact" />
              <Label htmlFor="contact">Usa lente de contato</Label>
            </div>
          </div>
        </Section>

        <Section title="Badge">
          <div className="flex flex-wrap gap-2">
            <Badge>Rascunho</Badge>
            <Badge variant="info">Agendada</Badge>
            <Badge variant="success">Concluída</Badge>
            <Badge variant="warning">Pendente</Badge>
            <Badge variant="danger">Cancelada</Badge>
          </div>
        </Section>

        <Section title="Tabs">
          <Tabs defaultValue="exam">
            <TabsList>
              <TabsTrigger value="exam">Exame</TabsTrigger>
              <TabsTrigger value="prescription">Receita</TabsTrigger>
              <TabsTrigger value="order">Ordem de serviço</TabsTrigger>
              <TabsTrigger value="history" disabled>
                Histórico
              </TabsTrigger>
            </TabsList>
            <TabsContent value="exam" className="text-text-muted">
              Conteúdo do exame.
            </TabsContent>
            <TabsContent value="prescription" className="text-text-muted">
              Conteúdo da receita.
            </TabsContent>
            <TabsContent value="order" className="text-text-muted">
              Conteúdo da ordem de serviço.
            </TabsContent>
          </Tabs>
        </Section>

        <Section title="Table">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    aria-label="Selecionar todas"
                    checked={selected.length === appointments.length}
                    onCheckedChange={(checked) =>
                      setSelected(checked ? appointments.map((a) => a.id) : [])
                    }
                  />
                </TableHead>
                <TableHead>Horário</TableHead>
                <TableHead>Sala</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appointments.map((a) => {
                const isSelected = selected.includes(a.id)
                return (
                  <TableRow key={a.id} data-state={isSelected ? "selected" : undefined}>
                    <TableCell>
                      <Checkbox
                        aria-label={`Selecionar ${a.time}`}
                        checked={isSelected}
                        onCheckedChange={(checked) =>
                          setSelected((prev) =>
                            checked ? [...prev, a.id] : prev.filter((id) => id !== a.id),
                          )
                        }
                      />
                    </TableCell>
                    <TableCell>{a.time}</TableCell>
                    <TableCell>{a.room}</TableCell>
                    <TableCell className="text-text-muted">{a.status}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Section>

        <Section title="Camadas">
          <div className="flex flex-wrap gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Dialog</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Cancelar consulta</DialogTitle>
                  <DialogDescription>
                    A consulta volta a ficar disponível na agenda.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Voltar</Button>
                  </DialogClose>
                  <Button variant="danger">Cancelar consulta</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">Sheet</Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Filtros</SheetTitle>
                  <SheetDescription>Refine a lista de consultas.</SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">Popover</Button>
              </PopoverTrigger>
              <PopoverContent>Detalhe em camada flutuante.</PopoverContent>
            </Popover>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline">Tooltip</Button>
              </TooltipTrigger>
              <TooltipContent>Atalho: N</TooltipContent>
            </Tooltip>

            <Button variant="outline" onClick={() => notify.success("saved")}>
              Toast
            </Button>
          </div>
        </Section>

        <Toaster />
      </main>
    </TooltipProvider>
  )
}
