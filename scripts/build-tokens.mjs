#!/usr/bin/env node
// Lê tokens/tokens.json (DTCG 2025.10), valida gamut e contraste WCAG,
// e gera app/tokens.css para Tailwind v4 + shadcn/ui.
// Uso: node scripts/build-tokens.mjs [--check]   (--check: valida e confere se app/tokens.css está atualizado, não escreve)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { wcagContrast, inGamut } from "culori"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const src = JSON.parse(readFileSync(resolve(root, "tokens/tokens.json"), "utf8"))
const OUT = resolve(root, "app/tokens.css")
const checkOnly = process.argv.includes("--check")

// ---------- flatten + resolve aliases ----------
const flat = new Map() // path -> { type, value }
;(function walk(node, path, inheritedType) {
  const type = node.$type ?? inheritedType
  if ("$value" in node) return flat.set(path.join("."), { type, value: node.$value })
  for (const [k, v] of Object.entries(node))
    if (!k.startsWith("$") && typeof v === "object") walk(v, [...path, k], type)
})(src, [], undefined)

const resolveTok = (path, seen = new Set()) => {
  if (seen.has(path)) throw new Error(`Alias circular: ${[...seen, path].join(" -> ")}`)
  const t = flat.get(path)
  if (!t) throw new Error(`Token inexistente: ${path}`)
  const m = typeof t.value === "string" && t.value.match(/^\{(.+)\}$/)
  if (!m) return t
  seen.add(path)
  const target = resolveTok(m[1], seen)
  return { type: t.type ?? target.type, value: target.value, alias: m[1] }
}

// ---------- formatters ----------
const toCulori = (v) => ({
  mode: "oklch",
  l: v.components[0],
  c: v.components[1],
  h: v.components[2],
  alpha: v.alpha ?? 1,
})
const fmtColor = (v) =>
  `oklch(${v.components.join(" ")}${v.alpha !== undefined && v.alpha !== 1 ? ` / ${v.alpha}` : ""})`
const fmtDim = (v) => `${v.value}${v.unit}`
const fmtVal = (type, v) => {
  switch (type) {
    case "color":
      return fmtColor(v)
    case "dimension":
      return fmtDim(v)
    case "duration":
      return `${v.value}${v.unit}`
    case "cubicBezier":
      return `cubic-bezier(${v.join(", ")})`
    case "fontFamily":
      return (Array.isArray(v) ? v : [v])
        .map((f) => (/\s/.test(f) && !f.includes("-") ? `"${f}"` : /\s/.test(f) ? `"${f}"` : f))
        .join(", ")
    case "shadow":
      return (Array.isArray(v) ? v : [v])
        .map(
          (s) =>
            `${fmtDim(s.offsetX)} ${fmtDim(s.offsetY)} ${fmtDim(s.blur)} ${fmtDim(s.spread)} ${fmtColor(s.color)}`,
        )
        .join(", ")
    default:
      return String(v)
  }
}
const cssVarFor = (path) => {
  const [head, ...rest] = path.split(".")
  if (head === "primitive") return `--primitive-${rest.join("-")}`
  if (head === "semantic") return `--${rest.join("-")}`
  return `--${path.replaceAll(".", "-")}`
}
const valueOrVar = (path) => {
  const t = flat.get(path)
  const m = typeof t.value === "string" && t.value.match(/^\{(.+)\}$/)
  return m ? `var(${cssVarFor(m[1])})` : fmtVal(t.type, t.value)
}

// ---------- validation ----------
const errors = []
const colorOf = (name) => toCulori(resolveTok(`semantic.${name}`).value)

for (const [path, t] of flat) {
  if (t.type === "color" && typeof t.value === "object" && !inGamut("rgb")(toCulori(t.value)))
    errors.push(`Fora do gamut sRGB: ${path}`)
}

const pairs = [] // [fg, bg, min, motivo]
const AA = 4.5,
  UI = 3
for (const bg of ["canvas", "surface", "surface-sunken", "surface-hover", "surface-selected"]) {
  pairs.push(["text", bg, AA, "texto"], ["text-muted", bg, AA, "texto secundário"])
}
pairs.push(
  ["text-placeholder", "surface", AA, "placeholder (WCAG conta como texto)"],
  ["text-placeholder", "canvas", AA, "placeholder sobre canvas"],
  ["border-strong", "surface", UI, "borda de input (1.4.11)"],
  ["border-strong", "canvas", UI, "borda de input (1.4.11)"],
  ["focus-ring", "surface", UI, "foco (2.4.11/1.4.11)"],
  ["focus-ring", "canvas", UI, "foco (2.4.11/1.4.11)"],
  ["primary-fg", "primary", AA, "botão primário"],
  ["primary-fg", "primary-hover", AA, "botão primário hover"],
  ["primary", "surface", AA, "link"],
  ["primary", "canvas", AA, "link sobre canvas"],
  ["primary-subtle-fg", "primary-subtle", AA, "item selecionado"],
  ["danger-fg", "danger-hover", AA, "botão danger hover"],
  ["danger-text", "danger-subtle", AA, "botão danger-outline hover"],
)
for (const s of ["danger", "warning", "success", "info", "clinical-critical", "clinical-caution"]) {
  pairs.push(
    [`${s}-fg`, s, AA, "texto sobre sólido"],
    [`${s}-subtle-fg`, `${s}-subtle`, AA, "texto sobre fundo suave"],
    [`${s}-text`, "surface", AA, "texto de status na superfície"],
    [`${s}-text`, "canvas", AA, "texto de status no canvas"],
  )
  // Sólidos claros (âmbar) carregam texto escuro: a borda do preenchimento não identifica o componente.
  if (!["warning", "clinical-caution"].includes(s))
    pairs.push([s, "surface", UI, "sólido como ícone/indicador"])
}

const report = pairs.map(([fg, bg, min, why]) => {
  const r = wcagContrast(colorOf(fg), colorOf(bg))
  if (r < min) errors.push(`Contraste ${r.toFixed(2)} < ${min}: ${fg} sobre ${bg} (${why})`)
  return { fg, bg, r, min }
})

// clinical-critical precisa ser distinguível de danger (não só "outro vermelho")
{
  const a = resolveTok("semantic.clinical-critical").value.components,
    b = resolveTok("semantic.danger").value.components
  const dh = Math.abs(a[2] - b[2])
  if (dh < 15) errors.push(`clinical-critical e danger com matiz quase igual (Δh=${dh})`)
}

if (process.argv.includes("--report")) {
  const w = Math.max(...report.map((x) => `${x.fg} / ${x.bg}`.length))
  for (const x of report)
    console.log(`${`${x.fg} / ${x.bg}`.padEnd(w)}  ${x.r.toFixed(2).padStart(5)}  (mín ${x.min})`)
}
if (errors.length) {
  console.error("✗ Tokens inválidos:\n  " + errors.join("\n  "))
  process.exit(1)
}
console.log(`✓ ${flat.size} tokens, ${pairs.length} pares de contraste OK`)

// ---------- CSS ----------
const L = []
const group = (prefix) => [...flat.keys()].filter((p) => p.startsWith(prefix))
L.push(
  "/* GERADO por scripts/build-tokens.mjs a partir de tokens/tokens.json — NÃO EDITE À MÃO. */",
  "",
  ":root {",
)
L.push("  /* primitivos: não expostos como utilitários Tailwind */")
for (const p of group("primitive.")) L.push(`  ${cssVarFor(p)}: ${valueOrVar(p)};`)
L.push("", "  /* semânticos */")
for (const p of group("semantic.")) L.push(`  ${cssVarFor(p)}: ${valueOrVar(p)};`)
L.push("", "  /* aliases shadcn/ui → semânticos (componentes shadcn funcionam sem edição) */")
const shadcn = {
  background: "canvas",
  foreground: "text",
  card: "surface",
  "card-foreground": "text",
  popover: "surface",
  "popover-foreground": "text",
  primary: "primary",
  "primary-foreground": "primary-fg",
  secondary: "surface-sunken",
  "secondary-foreground": "text",
  muted: "surface-sunken",
  "muted-foreground": "text-muted",
  accent: "surface-hover",
  "accent-foreground": "text",
  destructive: "danger",
  "destructive-foreground": "danger-fg",
  border: "border",
  input: "border-strong",
  ring: "focus-ring",
  sidebar: "canvas",
  "sidebar-foreground": "text",
  "sidebar-primary": "primary",
  "sidebar-primary-foreground": "primary-fg",
  "sidebar-accent": "surface-hover",
  "sidebar-accent-foreground": "text",
  "sidebar-border": "border",
  "sidebar-ring": "focus-ring",
  "chart-1": "primary",
  "chart-2": "info",
  "chart-3": "success",
  "chart-4": "warning",
  "chart-5": "text-muted",
}
// shadcn usa --primary etc.; nossos semânticos já ocupam alguns nomes. Só emite quando o nome difere.
for (const [k, v] of Object.entries(shadcn)) if (k !== v) L.push(`  --${k}: var(--${v});`)
L.push("  --radius: var(--radius-md);")
L.push("}", "")

L.push("@theme inline {")
L.push("  /* Zera paletas/escalas padrão do Tailwind: só existem utilitários dos nossos tokens. */")
L.push(
  "  --color-*: initial;",
  "  --font-*: initial;",
  "  --text-*: initial;",
  "  --font-weight-*: initial;",
  "  --radius-*: initial;",
  "  --shadow-*: initial;",
  "  --ease-*: initial;",
  "",
)
L.push("  --color-transparent: transparent;", "  --color-current: currentColor;")
const colorNames = [
  ...group("semantic.").map((p) => p.split(".").slice(1).join("-")),
  ...Object.keys(shadcn).filter((k) => !flat.has(`semantic.${k}`)),
]
for (const n of [...new Set(colorNames)]) L.push(`  --color-${n}: var(--${n});`)
L.push("")
for (const p of group("font.family.")) L.push(`  --font-${p.split(".").pop()}: ${valueOrVar(p)};`)
for (const p of group("font.weight."))
  L.push(`  --font-weight-${p.split(".").pop()}: ${valueOrVar(p)};`)
for (const p of group("font.size.")) {
  const k = p.split(".").pop()
  L.push(
    `  --text-${k}: ${valueOrVar(p)};`,
    `  --text-${k}--line-height: ${valueOrVar(`font.lineHeight.${k}`)};`,
  )
}
for (const p of group("radius.")) L.push(`  --radius-${p.split(".").pop()}: ${valueOrVar(p)};`)
for (const p of group("shadow.")) L.push(`  --shadow-${p.split(".").pop()}: ${valueOrVar(p)};`)
for (const p of group("motion.easing.")) L.push(`  --ease-${p.split(".").pop()}: ${valueOrVar(p)};`)
L.push("}", "")

L.push(":root {")
for (const p of [...group("size."), ...group("motion.duration.")])
  L.push(`  ${cssVarFor(p)}: ${valueOrVar(p)};`)
L.push("}", "")

const css = L.join("\n")
const rel = OUT.replace(root + "/", "")
if (checkOnly) {
  if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== css) {
    console.error(`✗ ${rel} desatualizado em relação a tokens/tokens.json. Rode: npm run tokens`)
    process.exit(1)
  }
  console.log(`✓ ${rel} atualizado`)
  process.exit(0)
}
mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, css)
console.log(`→ ${OUT.replace(root + "/", "")}`)
