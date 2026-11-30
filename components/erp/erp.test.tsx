import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, test, vi } from "vitest"
import { axe } from "vitest-axe"

import { AppShell } from "@/components/erp/app-shell"
import {
  createDataTableColumns,
  DataTable,
  type DataTableColumn,
} from "@/components/erp/data-table"
import { EmptyState } from "@/components/erp/empty-state"
import { ErrorState } from "@/components/erp/error-state"
import { LoadingState } from "@/components/erp/loading-state"
import { PageHeader } from "@/components/erp/page-header"
import { isSidebarCollapsed, sidebarCookie } from "@/lib/sidebar-cookie"

const pathname = vi.hoisted(() => ({ current: "/agenda" }))
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }))

type Row = { id: string; name: string; minutes: number }

const ROWS: Row[] = [
  { id: "r1", name: "Bruno", minutes: 20 },
  { id: "r2", name: "Ana", minutes: 40 },
  { id: "r3", name: "Carla", minutes: 5 },
]

const helper = createDataTableColumns<Row>()
const COLUMNS: DataTableColumn<Row>[] = [
  helper.accessor("name", { header: "Nome" }),
  helper.accessor("minutes", { header: "Minutos", meta: { align: "right" } }),
]

function bodyRows() {
  return screen.getAllByRole("row").slice(1)
}

describe("DataTable", () => {
  test("ordena pelo cabeçalho e expõe aria-sort", async () => {
    const user = userEvent.setup()
    render(<DataTable label="Pessoas" columns={COLUMNS} data={ROWS} getRowId={(r) => r.id} />)
    const header = screen.getByRole("columnheader", { name: /Nome/ })
    expect(header).toHaveAttribute("aria-sort", "none")
    await user.click(within(header).getByRole("button"))
    expect(header).toHaveAttribute("aria-sort", "ascending")
    expect(bodyRows().map((r) => r.textContent)).toEqual(["Ana40", "Bruno20", "Carla5"])
    await user.click(within(header).getByRole("button"))
    expect(header).toHaveAttribute("aria-sort", "descending")
    expect(bodyRows()[0]).toHaveTextContent("Carla")
  })

  test("ordena números como números", async () => {
    const user = userEvent.setup()
    render(<DataTable label="Pessoas" columns={COLUMNS} data={ROWS} getRowId={(r) => r.id} />)
    await user.click(
      within(screen.getByRole("columnheader", { name: /Minutos/ })).getByRole("button"),
    )
    const minutes = bodyRows().map((r) => within(r).getAllByRole("cell").at(-1)!.textContent)
    expect(minutes).toEqual(["5", "20", "40"])
  })

  test("alinha colunas numéricas à direita", () => {
    render(<DataTable label="Pessoas" columns={COLUMNS} data={ROWS} getRowId={(r) => r.id} />)
    expect(screen.getByRole("columnheader", { name: /Minutos/ })).toHaveClass("text-right")
    expect(within(bodyRows()[0]).getAllByRole("cell")[1]).toHaveClass("text-right")
  })

  test("seleção marca a linha com surface-selected", async () => {
    const user = userEvent.setup()
    render(
      <DataTable
        label="Pessoas"
        columns={COLUMNS}
        data={ROWS}
        getRowId={(r) => r.id}
        rowLabel={(r) => r.name}
        selectable
      />,
    )
    await user.click(screen.getByRole("checkbox", { name: "Selecionar Bruno" }))
    expect(
      screen.getByRole("checkbox", { name: "Selecionar Bruno" }).closest("tr"),
    ).toHaveAttribute("data-state", "selected")
    await user.click(screen.getByRole("checkbox", { name: "Selecionar todas as linhas da página" }))
    expect(
      screen.getAllByRole("row").filter((r) => r.getAttribute("data-state") === "selected"),
    ).toHaveLength(3)
  })

  test("densidade compacta usa h-row-compact", () => {
    render(
      <DataTable
        label="Pessoas"
        columns={COLUMNS}
        data={ROWS}
        getRowId={(r) => r.id}
        density="compact"
      />,
    )
    expect(bodyRows()[0]).toHaveClass("h-row-compact")
  })

  test("pagina no cliente", async () => {
    const user = userEvent.setup()
    render(
      <DataTable
        label="Pessoas"
        columns={COLUMNS}
        data={ROWS}
        getRowId={(r) => r.id}
        pageSize={2}
      />,
    )
    expect(bodyRows()).toHaveLength(2)
    expect(screen.getByText("Página 1 de 2")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Página anterior" })).toBeDisabled()
    await user.click(screen.getByRole("button", { name: "Próxima página" }))
    expect(bodyRows()).toHaveLength(1)
    expect(screen.getByText("Página 2 de 2")).toBeInTheDocument()
  })

  test("paginação no servidor usa o total informado e não fatia os dados", () => {
    render(
      <DataTable
        label="Pessoas"
        columns={COLUMNS}
        data={ROWS}
        getRowId={(r) => r.id}
        manual={{ rowCount: 30 }}
        pagination={{ pageIndex: 0, pageSize: 3 }}
        onPaginationChange={() => {}}
      />,
    )
    expect(bodyRows()).toHaveLength(3)
    expect(screen.getByText("Página 1 de 10")).toBeInTheDocument()
  })

  test("servidor: ordenar volta para a primeira página", async () => {
    const user = userEvent.setup()
    const onSortingChange = vi.fn()
    const onPaginationChange = vi.fn()
    render(
      <DataTable
        label="Pessoas"
        columns={COLUMNS}
        data={ROWS}
        getRowId={(r) => r.id}
        manual={{ rowCount: 30 }}
        sorting={[]}
        onSortingChange={onSortingChange}
        pagination={{ pageIndex: 4, pageSize: 3 }}
        onPaginationChange={onPaginationChange}
      />,
    )
    await user.click(within(screen.getByRole("columnheader", { name: /Nome/ })).getByRole("button"))
    expect(onSortingChange).toHaveBeenCalled()
    const update = onPaginationChange.mock.calls.at(-1)![0]
    expect(update({ pageIndex: 4, pageSize: 3 })).toEqual({ pageIndex: 0, pageSize: 3 })
  })

  test("servidor: próxima página delega ao controle externo", async () => {
    const user = userEvent.setup()
    const onPaginationChange = vi.fn()
    render(
      <DataTable
        label="Pessoas"
        columns={COLUMNS}
        data={ROWS}
        getRowId={(r) => r.id}
        manual={{ rowCount: 30 }}
        pagination={{ pageIndex: 0, pageSize: 3 }}
        onPaginationChange={onPaginationChange}
      />,
    )
    await user.click(screen.getByRole("button", { name: "Próxima página" }))
    const update = onPaginationChange.mock.calls.at(-1)![0]
    expect(update({ pageIndex: 0, pageSize: 3 })).toMatchObject({ pageIndex: 1 })
  })

  test("paginação continua visível e desabilitada durante o carregamento", () => {
    render(
      <DataTable
        label="Pessoas"
        columns={COLUMNS}
        data={ROWS}
        getRowId={(r) => r.id}
        pageSize={2}
        loading
      />,
    )
    expect(screen.getByRole("navigation", { name: "Paginação de Pessoas" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Próxima página" })).toBeDisabled()
  })

  test("área com rolagem horizontal vira região focável", () => {
    const width = vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(900)
    const client = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(400)
    render(<DataTable label="Pessoas" columns={COLUMNS} data={ROWS} getRowId={(r) => r.id} />)
    const region = screen.getByRole("region", { name: "Pessoas (rolagem horizontal)" })
    expect(region).toHaveAttribute("tabindex", "0")
    width.mockRestore()
    client.mockRestore()
  })

  test("sem rolagem horizontal não cria parada de Tab extra", () => {
    render(<DataTable label="Pessoas" columns={COLUMNS} data={ROWS} getRowId={(r) => r.id} />)
    expect(screen.queryByRole("region")).not.toBeInTheDocument()
  })

  test("estados vazio, carregando e erro", () => {
    const { rerender } = render(
      <DataTable
        label="Pessoas"
        columns={COLUMNS}
        data={[]}
        getRowId={(r) => r.id}
        empty={<EmptyState title="Ninguém aqui" />}
      />,
    )
    expect(screen.getByText("Ninguém aqui")).toBeInTheDocument()

    rerender(
      <DataTable label="Pessoas" columns={COLUMNS} data={ROWS} getRowId={(r) => r.id} loading />,
    )
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true")
    expect(screen.getByRole("status")).toHaveTextContent("Carregando")

    const onRetry = vi.fn()
    rerender(
      <DataTable
        label="Pessoas"
        columns={COLUMNS}
        data={ROWS}
        getRowId={(r) => r.id}
        error={{ onRetry, reference: "X-1" }}
      />,
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Código: X-1")
  })

  test("sem violações de acessibilidade", async () => {
    const { container } = render(
      <DataTable
        label="Pessoas"
        columns={COLUMNS}
        data={ROWS}
        getRowId={(r) => r.id}
        rowLabel={(r) => r.name}
        selectable
        pageSize={2}
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe("estados", () => {
  test("erro não mostra detalhes técnicos e permite tentar de novo", async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<ErrorState onRetry={onRetry} />)
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar os dados")
    await user.click(screen.getByRole("button", { name: "Tentar de novo" }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  test("carregando é anunciado por leitor de tela", () => {
    render(<LoadingState label="Carregando agenda" />)
    expect(screen.getByRole("status")).toHaveTextContent("Carregando agenda")
  })

  test("sem violações de acessibilidade", async () => {
    const { container } = render(
      <>
        <EmptyState title="Vazio" description="Nada ainda" />
        <ErrorState />
        <LoadingState variant="rows" />
      </>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe("PageHeader", () => {
  test("título é o h1 da tela e ações ficam ao lado", () => {
    render(
      <PageHeader
        title="Pacientes"
        description="Cadastro"
        actions={<button>Novo</button>}
        back={{ href: "/", label: "Início" }}
      />,
    )
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Pacientes")
    expect(screen.getByRole("link", { name: "Início" })).toHaveAttribute("href", "/")
    expect(screen.getByRole("button", { name: "Novo" })).toBeInTheDocument()
  })
})

describe("AppShell e AppSidebar", () => {
  beforeEach(() => {
    pathname.current = "/agenda"
    document.cookie = "argos_sidebar=; Max-Age=0; Path=/"
  })

  test("link de pular conteúdo é o primeiro foco e aponta para o main", async () => {
    const user = userEvent.setup()
    render(<AppShell>conteúdo</AppShell>)
    await user.tab()
    const skip = screen.getByRole("link", { name: "Pular para o conteúdo" })
    expect(skip).toHaveFocus()
    expect(skip).toHaveAttribute("href", "#conteudo")
    expect(screen.getByRole("main")).toHaveAttribute("id", "conteudo")
  })

  test("marca o item ativo pela rota, inclusive em sub-rotas", () => {
    pathname.current = "/pacientes/123"
    render(<AppShell>conteúdo</AppShell>)
    expect(screen.getByRole("link", { name: "Pacientes" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Agenda" })).not.toHaveAttribute("aria-current")
  })

  test("recolher grava o cookie e mantém os nomes acessíveis", async () => {
    const user = userEvent.setup()
    render(<AppShell>conteúdo</AppShell>)
    await user.click(screen.getByRole("button", { name: "Recolher menu" }))
    expect(document.cookie).toContain("argos_sidebar=collapsed")
    expect(screen.getByRole("navigation", { name: "Navegação principal" })).toHaveAttribute(
      "data-collapsed",
      "true",
    )
    expect(screen.getByRole("link", { name: "Agenda" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Expandir menu" })).toBeInTheDocument()
  })

  test("começa recolhida quando o servidor leu o cookie", () => {
    render(<AppShell defaultCollapsed>conteúdo</AppShell>)
    expect(screen.getByRole("button", { name: "Expandir menu" })).toBeInTheDocument()
  })

  test("cookie guarda só o estado do menu", () => {
    expect(sidebarCookie(true, false)).toMatch(
      /^argos_sidebar=collapsed; Path=\/; Max-Age=\d+; SameSite=Lax$/,
    )
    expect(sidebarCookie(false, true)).toMatch(/^argos_sidebar=expanded; .*; SameSite=Lax; Secure$/)
    expect(isSidebarCollapsed("collapsed")).toBe(true)
    expect(isSidebarCollapsed("qualquer")).toBe(false)
    expect(isSidebarCollapsed(undefined)).toBe(false)
  })

  test("sem violações de acessibilidade", async () => {
    const { container } = render(<AppShell header={<span>Clínica</span>}>conteúdo</AppShell>)
    expect(await axe(container)).toHaveNoViolations()
  })
})
