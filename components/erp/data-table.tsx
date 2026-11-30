"use client"

import * as React from "react"
import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react"

import { EmptyState } from "@/components/erp/empty-state"
import { ErrorState } from "@/components/erp/error-state"
import { LoadingState } from "@/components/erp/loading-state"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text, datetime: sortFn_datetime },
  rowSelectionFeature,
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
})

export type DataTableFeatures = typeof dataTableFeatures

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- colunas de uma mesma tabela têm tipos de valor diferentes
export type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData, any>

export function createDataTableColumns<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>()
}

declare module "@tanstack/table-core" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TFeatures, TData, TValue> {
    align?: "left" | "right"
    label?: string
  }
}

type Density = "compact" | "default"

type DataTableProps<TData extends RowData> = {
  /** Referência estável: defina no escopo do módulo ou em useMemo. */
  columns: DataTableColumn<TData>[]
  data: TData[]
  getRowId: (row: TData) => string
  label: string
  rowLabel?: (row: TData) => string
  density?: Density
  selectable?: boolean
  rowSelection?: RowSelectionState
  onRowSelectionChange?: React.Dispatch<React.SetStateAction<RowSelectionState>>
  sorting?: SortingState
  onSortingChange?: React.Dispatch<React.SetStateAction<SortingState>>
  pagination?: PaginationState
  onPaginationChange?: React.Dispatch<React.SetStateAction<PaginationState>>
  pageSize?: number
  manual?: { rowCount: number }
  loading?: boolean
  error?: { onRetry?: () => void; reference?: string } | null
  empty?: React.ReactNode
  className?: string
}

const ROW_HEIGHT: Record<Density, string> = { compact: "h-row-compact", default: "h-row" }

const DEFAULT_SORTING: SortingState = []
const DEFAULT_SELECTION: RowSelectionState = {}

function useControllable<T>(
  value: T | undefined,
  onChange: React.Dispatch<React.SetStateAction<T>> | undefined,
  initial: T,
) {
  const [inner, setInner] = React.useState<T>(initial)
  return [value ?? inner, onChange ?? setInner] as const
}

function useHasOverflow<T extends HTMLElement>() {
  const ref = React.useRef<T>(null)
  const [overflow, setOverflow] = React.useState(false)
  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const update = () => setOverflow(element.scrollWidth > element.clientWidth)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    return () => observer.disconnect()
  }, [])
  return [ref, overflow] as const
}

function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  label,
  rowLabel,
  density = "default",
  selectable = false,
  rowSelection: rowSelectionProp,
  onRowSelectionChange,
  sorting: sortingProp,
  onSortingChange,
  pagination: paginationProp,
  onPaginationChange,
  pageSize,
  manual,
  loading = false,
  error = null,
  empty,
  className,
}: DataTableProps<TData>) {
  const [sorting, setSortingState] = useControllable(sortingProp, onSortingChange, DEFAULT_SORTING)
  const [rowSelection, setRowSelection] = useControllable(
    rowSelectionProp,
    onRowSelectionChange,
    DEFAULT_SELECTION,
  )
  const [pagination, setPagination] = useControllable(paginationProp, onPaginationChange, {
    pageIndex: 0,
    pageSize: pageSize ?? Number.MAX_SAFE_INTEGER,
  })
  const paginated = pageSize !== undefined || paginationProp !== undefined

  const setSorting: React.Dispatch<React.SetStateAction<SortingState>> = (updater) => {
    setSortingState(updater)
    setPagination((current) => (current.pageIndex === 0 ? current : { ...current, pageIndex: 0 }))
  }

  const rowLabelRef = React.useRef(rowLabel)
  React.useEffect(() => {
    rowLabelRef.current = rowLabel
  })

  const allColumns = React.useMemo<DataTableColumn<TData>[]>(() => {
    if (!selectable) return columns
    const selectColumn: DataTableColumn<TData> = {
      id: "__select",
      enableSorting: false,
      header: ({ table }) => (
        <Checkbox
          aria-label="Selecionar todas as linhas da página"
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          aria-label={`Selecionar ${rowLabelRef.current ? rowLabelRef.current(row.original) : `linha ${row.index + 1}`}`}
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onCheckedChange={(checked) => row.toggleSelected(checked === true)}
        />
      ),
    }
    return [selectColumn, ...columns]
  }, [columns, selectable])

  const table = useTable({
    features: dataTableFeatures,
    columns: allColumns,
    data,
    getRowId,
    state: { sorting, rowSelection, pagination },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    enableRowSelection: selectable,
    enableSortingRemoval: true,
    sortDescFirst: false,
    manualSorting: !!manual,
    manualPagination: !!manual || !paginated,
    rowCount: manual?.rowCount,
  })

  const [scrollRef, hasOverflow] = useHasOverflow<HTMLDivElement>()
  const rows = table.getRowModel().rows
  const columnCount = allColumns.length

  function body() {
    if (loading) {
      return (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={columnCount} className="p-0">
            <LoadingState variant="rows" rows={5} />
          </TableCell>
        </TableRow>
      )
    }
    if (error) {
      return (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={columnCount}>
            <ErrorState onRetry={error.onRetry} reference={error.reference} />
          </TableCell>
        </TableRow>
      )
    }
    if (rows.length === 0) {
      return (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={columnCount}>
            {empty ?? <EmptyState title="Nenhum registro" />}
          </TableCell>
        </TableRow>
      )
    }
    return rows.map((row) => (
      <TableRow
        key={row.id}
        data-state={row.getIsSelected() ? "selected" : undefined}
        className={ROW_HEIGHT[density]}
      >
        {row.getAllCells().map((cell) => (
          <TableCell
            key={cell.id}
            className={cn(
              cell.column.columnDef.meta?.align === "right" && "text-right",
              cell.column.id === "__select" && "w-10",
            )}
          >
            <table.FlexRender cell={cell} />
          </TableCell>
        ))}
      </TableRow>
    ))
  }

  return (
    <div data-slot="data-table" className={cn("flex flex-col gap-2", className)}>
      <div
        ref={scrollRef}
        role={hasOverflow ? "region" : undefined}
        aria-label={hasOverflow ? `${label} (rolagem horizontal)` : undefined}
        tabIndex={hasOverflow ? 0 : undefined}
        className="overflow-x-auto rounded-lg"
      >
        <Table aria-label={label} aria-busy={loading || undefined}>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id} className={cn("hover:bg-transparent", ROW_HEIGHT[density])}>
                {group.headers.map((header) => {
                  const align = header.column.columnDef.meta?.align
                  const sorted = header.column.getIsSorted()
                  const canSort = header.column.getCanSort()
                  const content = header.isPlaceholder ? null : <table.FlexRender header={header} />
                  return (
                    <TableHead
                      key={header.id}
                      scope="col"
                      aria-sort={
                        canSort
                          ? sorted === "asc"
                            ? "ascending"
                            : sorted === "desc"
                              ? "descending"
                              : "none"
                          : undefined
                      }
                      className={cn(
                        align === "right" && "text-right",
                        header.column.id === "__select" && "w-10",
                      )}
                    >
                      {canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1 rounded-sm text-xs font-medium text-text-muted transition-colors duration-fast ease-standard hover:text-text",
                            align === "right" && "flex-row-reverse",
                          )}
                        >
                          {content}
                          {sorted === "asc" ? (
                            <ArrowUpIcon aria-hidden="true" className="size-3.5" />
                          ) : sorted === "desc" ? (
                            <ArrowDownIcon aria-hidden="true" className="size-3.5" />
                          ) : (
                            <ArrowUpDownIcon
                              aria-hidden="true"
                              className="size-3.5 text-text-disabled"
                            />
                          )}
                        </button>
                      ) : (
                        content
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>{body()}</TableBody>
        </Table>
      </div>

      {paginated ? (
        <nav
          aria-label={`Paginação de ${label}`}
          className="flex items-center justify-end gap-2 text-sm text-text-muted"
        >
          <span aria-live="polite" aria-atomic="true">
            Página {table.state.pagination.pageIndex + 1} de {Math.max(table.getPageCount(), 1)}
          </span>
          <Button
            variant="outline"
            size="icon-compact"
            aria-label="Página anterior"
            disabled={loading || !table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-compact"
            aria-label="Próxima página"
            disabled={loading || !table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            <ChevronRightIcon />
          </Button>
        </nav>
      ) : null}
    </div>
  )
}

export { DataTable }
