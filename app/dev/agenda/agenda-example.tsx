"use client"

import * as React from "react"
import { CalendarPlusIcon, CalendarXIcon } from "lucide-react"

import { StatusBadge } from "@/components/clinical/status-badge"
import {
  createDataTableColumns,
  DataTable,
  type DataTableColumn,
} from "@/components/erp/data-table"
import { EmptyState } from "@/components/erp/empty-state"
import { PageHeader } from "@/components/erp/page-header"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { APPOINTMENT_STATUS } from "@/lib/status"

type Appointment = {
  id: string
  time: string
  patient: string
  recordNumber: string
  type: string
  room: string
  durationMin: number
  status: keyof typeof APPOINTMENT_STATUS
}

const APPOINTMENTS: Appointment[] = [
  {
    id: "a1",
    time: "08:00",
    patient: "Ana Souza",
    recordNumber: "0001-A",
    type: "Primeira consulta",
    room: "Sala 1",
    durationMin: 40,
    status: "completed",
  },
  {
    id: "a2",
    time: "08:40",
    patient: "Bruno Lima",
    recordNumber: "0002-B",
    type: "Retorno",
    room: "Sala 2",
    durationMin: 20,
    status: "no_show",
  },
  {
    id: "a3",
    time: "09:00",
    patient: "Carla Dias",
    recordNumber: "0003-C",
    type: "Adaptação de LC",
    room: "Sala 1",
    durationMin: 60,
    status: "in_progress",
  },
  {
    id: "a4",
    time: "10:00",
    patient: "Diego Alves",
    recordNumber: "0004-D",
    type: "Primeira consulta",
    room: "Sala 2",
    durationMin: 40,
    status: "confirmed",
  },
  {
    id: "a5",
    time: "10:40",
    patient: "Elisa Rocha",
    recordNumber: "0005-E",
    type: "Retorno",
    room: "Sala 1",
    durationMin: 20,
    status: "scheduled",
  },
  {
    id: "a6",
    time: "11:00",
    patient: "Fábio Nunes",
    recordNumber: "0006-F",
    type: "Retorno",
    room: "Sala 2",
    durationMin: 20,
    status: "cancelled",
  },
]

const helper = createDataTableColumns<Appointment>()

const COLUMNS: DataTableColumn<Appointment>[] = [
  helper.accessor("time", { header: "Horário" }),
  helper.accessor("patient", { header: "Paciente" }),
  helper.accessor("recordNumber", {
    header: "Prontuário",
    enableSorting: false,
    cell: (info) => <span className="font-mono">{info.getValue()}</span>,
  }),
  helper.accessor("type", { header: "Tipo" }),
  helper.accessor("room", { header: "Sala" }),
  helper.accessor("durationMin", {
    header: "Duração",
    meta: { align: "right" },
    cell: (info) => `${info.getValue()} min`,
  }),
  helper.accessor("status", {
    header: "Status",
    enableSorting: false,
    cell: (info) => <StatusBadge domain="appointment" status={info.getValue()} />,
  }),
]

type Mode = "data" | "loading" | "error" | "empty"

export function AgendaExample() {
  const [mode, setMode] = React.useState<Mode>("data")
  const [density, setDensity] = React.useState<"default" | "compact">("default")

  return (
    <div className="flex flex-col gap-6 p-6">
      <PageHeader
        title="Agenda do dia"
        description="Consultas de hoje em todas as salas"
        actions={
          <Button>
            <CalendarPlusIcon aria-hidden="true" />
            Agendar consulta
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Tabs value={mode} onValueChange={(value) => setMode(value as Mode)}>
          <TabsList aria-label="Estado de exemplo">
            <TabsTrigger value="data">Com dados</TabsTrigger>
            <TabsTrigger value="loading">Carregando</TabsTrigger>
            <TabsTrigger value="error">Erro</TabsTrigger>
            <TabsTrigger value="empty">Vazio</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button
          variant="outline"
          size="compact"
          onClick={() => setDensity((d) => (d === "default" ? "compact" : "default"))}
        >
          Densidade: {density === "default" ? "padrão" : "compacta"}
        </Button>
      </div>

      <DataTable
        label="Consultas do dia"
        columns={COLUMNS}
        data={mode === "empty" ? [] : APPOINTMENTS}
        getRowId={(row) => row.id}
        rowLabel={(row) => `consulta das ${row.time}`}
        density={density}
        selectable
        pageSize={5}
        loading={mode === "loading"}
        error={mode === "error" ? { onRetry: () => setMode("data"), reference: "AG-1042" } : null}
        empty={
          <EmptyState
            icon={CalendarXIcon}
            title="Nenhuma consulta hoje"
            description="As consultas agendadas para hoje aparecem aqui."
            action={
              <Button variant="outline" size="compact">
                Agendar consulta
              </Button>
            }
          />
        }
      />
    </div>
  )
}
