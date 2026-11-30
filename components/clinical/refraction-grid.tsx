"use client"

import * as React from "react"
import { ArrowLeftRightIcon, Undo2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { VisualAcuitySelect } from "@/components/clinical/visual-acuity"
import { useClinicSettings } from "@/lib/clinic-settings"
import { formatAcuity, type SnellenDenominator } from "@/lib/optometry/acuity"
import {
  formatAddition,
  formatAxis,
  formatCylinder,
  formatMillimeters,
  formatSphere,
  MILLIMETER_LIMITS,
  parseAxis,
  parseDiopter,
  parseMillimeters,
  cylinderConventionOf,
  toCanonical,
  toConvention,
  transpose,
  validateRefraction,
  type CylinderConvention,
  type Eye,
  type ParseResult,
  type Refraction,
} from "@/lib/optometry/refraction"
import { cn } from "@/lib/utils"

type RefractionRow = Refraction & {
  dnp: number | null
  height: number | null
  acuity: SnellenDenominator | null
}

type RefractionGridValue = Record<Eye, RefractionRow>

type RefractionColumn = "sphere" | "cylinder" | "axis" | "addition" | "dnp" | "height" | "acuity"

type TextColumn = Exclude<RefractionColumn, "acuity">

type ChangeMeta = {
  valid: boolean
  transposedFrom: CylinderConvention | null
}

const EYES: Eye[] = ["OD", "OE"]

const DEFAULT_COLUMNS: RefractionColumn[] = ["sphere", "cylinder", "axis", "addition"]

const COLUMN_LABELS: Record<RefractionColumn, string> = {
  sphere: "Esfera",
  cylinder: "Cilindro",
  axis: "Eixo",
  addition: "Adição",
  dnp: "DNP",
  height: "Altura",
  acuity: "AV cc longe",
}

const FIELD_LABELS: Record<RefractionColumn, string> = {
  sphere: "esfera",
  cylinder: "cilindro",
  axis: "eixo",
  addition: "adição",
  dnp: "DNP",
  height: "altura",
  acuity: "AV cc longe",
}

const CONVENTION_LABELS: Record<CylinderConvention, string> = {
  minus: "Cilindro negativo",
  plus: "Cilindro positivo",
}

const EMPTY_ROW: RefractionRow = {
  sphere: null,
  cylinder: null,
  axis: null,
  addition: null,
  dnp: null,
  height: null,
  acuity: null,
}

const FORMATTERS: Record<TextColumn, (value: number | null) => string> = {
  sphere: formatSphere,
  cylinder: formatCylinder,
  axis: formatAxis,
  addition: formatAddition,
  dnp: formatMillimeters,
  height: formatMillimeters,
}

const PARSERS: Record<TextColumn, (text: string) => ParseResult> = {
  sphere: parseDiopter,
  cylinder: parseDiopter,
  axis: parseAxis,
  addition: parseDiopter,
  dnp: (text) => parseMillimeters(text, MILLIMETER_LIMITS.dnp),
  height: (text) => parseMillimeters(text, MILLIMETER_LIMITS.height),
}

function opposite(convention: CylinderConvention): CylinderConvention {
  return convention === "minus" ? "plus" : "minus"
}

function refractionOf(row: RefractionRow): Refraction {
  return { sphere: row.sphere, cylinder: row.cylinder, axis: row.axis, addition: row.addition }
}

function inConvention(row: RefractionRow, convention: CylinderConvention): RefractionRow {
  return { ...row, ...toConvention(refractionOf(row), convention) }
}

function canonicalRow(row: RefractionRow): RefractionRow {
  return { ...row, ...toCanonical(refractionOf(row)) }
}

function textOf(row: RefractionRow): Record<TextColumn, string> {
  return {
    sphere: formatSphere(row.sphere),
    cylinder: formatCylinder(row.cylinder),
    axis: formatAxis(row.axis),
    addition: formatAddition(row.addition),
    dnp: formatMillimeters(row.dnp),
    height: formatMillimeters(row.height),
  }
}

type GridProps = {
  columns?: RefractionColumn[]
  caption?: string
  className?: string
}

type RefractionGridProps =
  | (GridProps & { mode: "view"; value: RefractionGridValue })
  | (GridProps & {
      mode: "edit"
      defaultValue?: RefractionGridValue
      onChange?: (value: RefractionGridValue, meta: ChangeMeta) => void
    })

function RefractionGrid(props: RefractionGridProps) {
  const { cylinderConvention } = useClinicSettings()
  return props.mode === "view" ? (
    <RefractionView {...props} />
  ) : (
    <RefractionEditor key={cylinderConvention} {...props} />
  )
}

function GridHeader({ columns }: { columns: RefractionColumn[] }) {
  return (
    <TableHeader>
      <TableRow>
        <TableHead scope="col" className="w-12">
          Olho
        </TableHead>
        {columns.map((column) => (
          <TableHead key={column} scope="col" className="text-right">
            {COLUMN_LABELS[column]}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  )
}

function RefractionView({
  value,
  columns = DEFAULT_COLUMNS,
  caption,
  className,
}: GridProps & { value: RefractionGridValue }) {
  const { cylinderConvention, acuityNotation } = useClinicSettings()
  const conventionId = `${React.useId()}-convention`
  return (
    <div data-slot="refraction-grid" className={cn("flex flex-col gap-1.5", className)}>
      <Table aria-label={caption ?? "Refração"} aria-describedby={conventionId}>
        <GridHeader columns={columns} />
        <TableBody>
          {EYES.map((eye) => {
            const row = inConvention(value[eye], cylinderConvention)
            const text = textOf(row)
            return (
              <TableRow key={eye}>
                <TableHead scope="row" className="font-semibold text-text">
                  {eye}
                </TableHead>
                {columns.map((column) => (
                  <TableCell key={column} className="text-right">
                    {column === "acuity"
                      ? row.acuity === null
                        ? ""
                        : formatAcuity(row.acuity, acuityNotation)
                      : text[column]}
                  </TableCell>
                ))}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <p id={conventionId} data-slot="refraction-convention" className="text-xs text-text-muted">
        {CONVENTION_LABELS[cylinderConvention]}
      </p>
    </div>
  )
}

type Draft = Record<Eye, Record<TextColumn, string>>
type Parsed = Record<Eye, RefractionRow>
type FieldKey = `${Eye}.${RefractionColumn}`
type FieldErrors = Partial<Record<FieldKey, string>>
type Snapshot = { parsed: Parsed; draft: Draft }

const REFRACTION_COLUMNS: TextColumn[] = ["sphere", "cylinder", "axis", "addition"]

function isEmptyRow(row: RefractionRow): boolean {
  return Object.values(row).every((value) => value === null)
}

function hasOppositeCylinder(row: RefractionRow, convention: CylinderConvention): boolean {
  return cylinderConventionOf(refractionOf(row)) === opposite(convention)
}

function ruleErrorsOf(parsed: Parsed, convention: CylinderConvention): FieldErrors {
  const errors: FieldErrors = {}
  for (const eye of EYES) {
    if (hasOppositeCylinder(parsed[eye], convention)) {
      errors[`${eye}.cylinder`] =
        `${CONVENTION_LABELS[opposite(convention)]}: a clínica usa ${CONVENTION_LABELS[convention].toLowerCase()}. Use Transpor.`
    }
    for (const issue of validateRefraction(refractionOf(parsed[eye]))) {
      errors[`${eye}.${issue.field}`] ??= issue.message
    }
  }
  return errors
}

function RefractionEditor({
  defaultValue,
  onChange,
  columns = DEFAULT_COLUMNS,
  caption,
  className,
}: GridProps & {
  defaultValue?: RefractionGridValue
  onChange?: (value: RefractionGridValue, meta: ChangeMeta) => void
}) {
  const { cylinderConvention } = useClinicSettings()
  const baseId = React.useId()
  const conventionId = `${baseId}-convention`

  const [parsed, setParsed] = React.useState<Parsed>(() => ({
    OD: inConvention(defaultValue?.OD ?? EMPTY_ROW, cylinderConvention),
    OE: inConvention(defaultValue?.OE ?? EMPTY_ROW, cylinderConvention),
  }))
  const [draft, setDraft] = React.useState<Draft>(() => ({
    OD: textOf(parsed.OD),
    OE: textOf(parsed.OE),
  }))
  const [parseErrors, setParseErrors] = React.useState<FieldErrors>({})
  const [showErrors, setShowErrors] = React.useState(
    () => !!defaultValue && EYES.some((eye) => !isEmptyRow(defaultValue[eye])),
  )
  const [transposedFrom, setTransposedFrom] = React.useState<CylinderConvention | null>(null)
  const [snapshot, setSnapshot] = React.useState<Snapshot | null>(null)
  const lastEmitted = React.useRef<string | null>(null)

  const errors: FieldErrors = showErrors
    ? { ...ruleErrorsOf(parsed, cylinderConvention), ...parseErrors }
    : parseErrors

  function emit(
    nextParsed: Parsed,
    nextParseErrors: FieldErrors,
    nextTransposed: CylinderConvention | null,
  ) {
    if (!onChange) return
    const value = { OD: canonicalRow(nextParsed.OD), OE: canonicalRow(nextParsed.OE) }
    const valid =
      Object.keys(nextParseErrors).length === 0 &&
      Object.keys(ruleErrorsOf(nextParsed, cylinderConvention)).length === 0
    const meta = { valid, transposedFrom: nextTransposed }
    const signature = JSON.stringify([value, meta])
    if (signature === lastEmitted.current) return
    lastEmitted.current = signature
    onChange(value, meta)
  }

  function commit(eye: Eye, column: TextColumn) {
    const result = PARSERS[column](draft[eye][column])
    const key: FieldKey = `${eye}.${column}`
    const nextParseErrors = { ...parseErrors }
    const nextValue = result.ok ? result.value : null
    const changed = parsed[eye][column] !== nextValue
    const nextParsed = changed
      ? { ...parsed, [eye]: { ...parsed[eye], [column]: nextValue } }
      : parsed

    if (result.ok) {
      delete nextParseErrors[key]
      setDraft((prev) => ({
        ...prev,
        [eye]: { ...prev[eye], [column]: FORMATTERS[column](result.value) },
      }))
    } else {
      nextParseErrors[key] = result.error
    }
    if (changed && REFRACTION_COLUMNS.includes(column)) setSnapshot(null)

    setParsed(nextParsed)
    setParseErrors(nextParseErrors)
    setShowErrors(true)
    emit(nextParsed, nextParseErrors, transposedFrom)
  }

  function setAcuity(eye: Eye, acuity: SnellenDenominator) {
    const nextParsed = { ...parsed, [eye]: { ...parsed[eye], acuity } }
    setParsed(nextParsed)
    emit(nextParsed, parseErrors, transposedFrom)
  }

  const eyesToTranspose = EYES.filter((eye) => hasOppositeCylinder(parsed[eye], cylinderConvention))
  const hasParseErrors = Object.keys(parseErrors).length > 0

  function transposeExternal() {
    const nextParsed = { ...parsed }
    const nextDraft = { ...draft }
    for (const eye of eyesToTranspose) {
      nextParsed[eye] = { ...parsed[eye], ...transpose(refractionOf(parsed[eye])) }
      nextDraft[eye] = { ...draft[eye], ...pickRefractionText(textOf(nextParsed[eye])) }
    }
    const nextTransposed = opposite(cylinderConvention)
    setSnapshot({ parsed, draft })
    setParsed(nextParsed)
    setDraft(nextDraft)
    setTransposedFrom(nextTransposed)
    setShowErrors(true)
    emit(nextParsed, parseErrors, nextTransposed)
  }

  function undoTransposition() {
    if (!snapshot) return
    setParsed(snapshot.parsed)
    setDraft(snapshot.draft)
    setSnapshot(null)
    setTransposedFrom(null)
    emit(snapshot.parsed, parseErrors, null)
  }

  const errorEntries = Object.entries(errors) as [FieldKey, string][]
  const errorId = (key: string) => `${baseId}-${key.replace(".", "-")}-error`
  const notice = transposedFrom
    ? `Valores transpostos de ${CONVENTION_LABELS[transposedFrom].toLowerCase()}`
    : undefined

  return (
    <div data-slot="refraction-grid" className={cn("flex flex-col gap-2", className)}>
      <Table aria-label={caption ?? "Refração"} aria-describedby={conventionId}>
        <GridHeader columns={columns} />
        <TableBody>
          {EYES.map((eye) => (
            <TableRow key={eye} className="hover:bg-transparent">
              <TableHead scope="row" className="font-semibold text-text">
                {eye}
              </TableHead>
              {columns.map((column) => {
                const key: FieldKey = `${eye}.${column}`
                const error = errors[key]
                const label = `${eye} ${FIELD_LABELS[column]}`
                if (column === "acuity") {
                  return (
                    <TableCell key={column} className="py-1 text-right">
                      <VisualAcuitySelect
                        aria-label={label}
                        size="compact"
                        className="ml-auto"
                        value={parsed[eye].acuity}
                        onValueChange={(next) => setAcuity(eye, next)}
                      />
                    </TableCell>
                  )
                }
                return (
                  <TableCell key={column} className="py-1">
                    <Input
                      aria-label={label}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? errorId(key) : undefined}
                      inputMode={column === "axis" ? "numeric" : "decimal"}
                      autoComplete="off"
                      spellCheck={false}
                      className={cn(
                        "ml-auto h-control-compact text-right",
                        column === "dnp" || column === "height" ? "w-24" : "w-20",
                      )}
                      value={draft[eye][column]}
                      onChange={(event) =>
                        setDraft((prev) => ({
                          ...prev,
                          [eye]: { ...prev[eye], [column]: event.target.value },
                        }))
                      }
                      onBlur={() => commit(eye, column)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") commit(eye, column)
                      }}
                    />
                  </TableCell>
                )
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
          <span id={conventionId} data-slot="refraction-convention">
            {CONVENTION_LABELS[cylinderConvention]}
          </span>
          <span role="status" className="font-medium text-info-text">
            {notice}
          </span>
        </div>
        {snapshot ? (
          <Button type="button" variant="ghost" size="compact" onClick={undoTransposition}>
            <Undo2Icon aria-hidden="true" />
            Desfazer transposição
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="compact"
            disabled={eyesToTranspose.length === 0 || hasParseErrors}
            onClick={transposeExternal}
          >
            <ArrowLeftRightIcon aria-hidden="true" />
            {`Transpor ${eyesToTranspose.length > 0 ? eyesToTranspose.join(" e ") + " " : ""}de ${CONVENTION_LABELS[opposite(cylinderConvention)].toLowerCase()}`}
          </Button>
        )}
      </div>

      <div aria-live="polite" data-slot="refraction-errors">
        {errorEntries.length > 0 ? (
          <ul className="flex flex-col gap-0.5 text-xs text-danger-text">
            {errorEntries.map(([key, message]) => {
              const [eye, column] = key.split(".") as [Eye, RefractionColumn]
              return (
                <li key={key} id={errorId(key)}>
                  {eye} {FIELD_LABELS[column]}: {message}
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
    </div>
  )
}

function pickRefractionText(text: Record<TextColumn, string>) {
  return { sphere: text.sphere, cylinder: text.cylinder, axis: text.axis, addition: text.addition }
}

export {
  RefractionGrid,
  type ChangeMeta as RefractionChangeMeta,
  type RefractionColumn,
  type RefractionGridValue,
  type RefractionRow,
}
