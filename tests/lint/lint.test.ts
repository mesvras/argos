import path from "node:path"

import { ESLint } from "eslint"
import { describe, expect, test } from "vitest"

const root = path.resolve(__dirname, "../..")
const eslint = new ESLint({ cwd: root })

async function lint(code: string, file: string) {
  const [result] = await eslint.lintText(code, { filePath: path.join(root, file) })
  return result.messages.map((m) => m.ruleId)
}

const TSX = "components/clinical/__fixture__.tsx"
const SCREEN = "app/__fixture__/page.tsx"

const cls = (classes: string) => `export const X = () => <div className="${classes}" />\n`

describe("regras de lint do design system", { timeout: 60_000 }, () => {
  test.each([
    ["bg-red-500", "cor da paleta padrão"],
    ["text-gray-700", "cor da paleta padrão"],
    ["text-white", "branco fixo"],
    ["w-[300px]", "valor arbitrário"],
    ["bg-[#ff0000]", "cor arbitrária"],
    ["top-[50%]", "posição arbitrária"],
    ["hover:max-h-[300px]", "valor arbitrário com variante"],
    ["[mask-type:luminance]", "propriedade arbitrária"],
    ["transition-[width]", "transição arbitrária"],
  ])("bloqueia %s (%s)", async (classes) => {
    expect(await lint(cls(classes), TSX)).toContain("better-tailwindcss/no-restricted-classes")
  })

  test.each([
    ["!w-[3px]", "important como prefixo"],
    ["w-[3px]!", "important como sufixo"],
    ["hover:!bg-[#fff]", "important com variante"],
    ["-mt-[3px]", "valor negativo"],
    ["data-[state=open]:w-[3px]", "valor arbitrário dentro de variante arbitrária"],
    ["bg-white/50", "opacidade em cor da paleta"],
    ["bg-(--qualquer)", "variável livre"],
    ["text-(color:--x)", "variável livre com tipo"],
  ])("bloqueia contorno %s (%s)", async (classes) => {
    expect(await lint(cls(classes), TSX)).toContain("better-tailwindcss/no-restricted-classes")
  })

  test.each([
    [
      "template literal",
      "export const X = (a: boolean) => <div className={`p-2 ${a ? 'w-[3px]' : ''}`} />",
    ],
    [
      "chave de objeto no cn",
      'import { cn } from "@/lib/utils"\nexport const X = (a: boolean) => <div className={cn({ "w-[3px]": a })} />',
    ],
    [
      "variants do cva",
      'import { cva } from "class-variance-authority"\nexport const v = cva("p-2", { variants: { s: { a: "w-[3px]" } } })',
    ],
    ["prop *ClassName", 'export const X = () => <div containerClassName="w-[3px]" />'],
    ["prop classNames", 'export const X = () => <div classNames={{ toast: "w-[3px]" }} />'],
  ])("verifica classes em %s", async (_, code) => {
    expect(await lint(`${code}\n`, TSX)).toContain("better-tailwindcss/no-restricted-classes")
  })

  test("a regra de valor arbitrário dispara sozinha", async () => {
    expect(await lint(cls("w-[300px]"), TSX)).toEqual(["better-tailwindcss/no-restricted-classes"])
  })

  test("classe da paleta padrão é barrada pela regra de paleta e pelo tema", async () => {
    expect(await lint(cls("bg-red-500"), TSX)).toEqual([
      "better-tailwindcss/no-unknown-classes",
      "better-tailwindcss/no-restricted-classes",
    ])
  })

  test("bloqueia classe que não existe no tema", async () => {
    expect(await lint(cls("bg-surfce"), TSX)).toContain("better-tailwindcss/no-unknown-classes")
  })

  test("bloqueia classes conflitantes", async () => {
    expect(await lint(cls("h-control h-row"), TSX)).toContain(
      "better-tailwindcss/no-conflicting-classes",
    )
  })

  test("bloqueia classes duplicadas", async () => {
    expect(await lint(cls("bg-surface bg-surface"), TSX)).toContain(
      "better-tailwindcss/no-duplicate-classes",
    )
  })

  test.each([
    "bg-surface text-text-muted border-border-strong",
    "h-control rounded-md shadow-popover duration-fast ease-standard",
    "bg-clinical-critical-subtle text-clinical-critical-subtle-fg",
    "data-[state=open]:animate-in data-[side=bottom]:slide-in-from-top-1",
    "[&_svg]:size-4 [&_svg:not([class*='size-'])]:size-4",
    "w-(--radix-popover-trigger-width)",
    "w-storyboard h-header size-control",
    "has-[>svg]:px-2 peer peer-disabled:opacity-50",
  ])("permite tokens e variantes do tema: %s", async (classes) => {
    expect(await lint(cls(classes), TSX)).toEqual([])
  })

  test("verifica classes dentro de cn e cva", async () => {
    const code = `import { cn } from "@/lib/utils"\nexport const c = cn("bg-red-500", "w-[1px]")\n`
    const rules = await lint(code, "components/ui/__fixture__.ts")
    expect(rules.filter((r) => r === "better-tailwindcss/no-restricted-classes")).toHaveLength(2)
  })

  test.each([
    `<div style={{ color: "#fff" }} />`,
    `<div style={{ background: "rgb(0 0 0)" }} />`,
    `<div style={{ borderColor: "oklch(0.5 0.1 200)" }} />`,
    "<div style={{ color: `hsl(${1} 50% 50%)` }} />",
  ])("bloqueia cor fixa em style: %s", async (jsx) => {
    expect(await lint(`export const X = () => ${jsx}\n`, TSX)).toContain("no-restricted-syntax")
  })

  test.each([
    `<div style={{ color: "red" }} />`,
    `<div style={{ backgroundColor: "white" }} />`,
    "<div style={{ borderColor: `var(--x)` }} />",
    `<svg fill="#fff" />`,
    `<svg stroke="red" />`,
  ])("bloqueia cor fixa em style ou atributo: %s", async (jsx) => {
    expect(await lint(`export const X = () => ${jsx}\n`, TSX)).toContain("no-restricted-syntax")
  })

  test("exige style inline para que as cores sejam verificadas", async () => {
    const code = `const s = { color: "#fff" }\nexport const X = () => <div style={s} />\n`
    expect(await lint(code, TSX)).toContain("no-restricted-syntax")
  })

  test.each([
    `<div style={{ mask: "url(#fade)" }} />`,
    `<div style={{ width: "50%", backgroundColor: "var(--surface)" }} />`,
    `<svg fill="currentColor" stroke="none" />`,
  ])("permite %s", async (jsx) => {
    expect(await lint(`export const X = () => ${jsx}\n`, TSX)).toEqual([])
  })

  test("permite variante com grupo nomeado", async () => {
    const code = `export const X = () => <div className="group/menu"><span className="group-data-[state=open]/menu:opacity-50" /></div>\n`
    expect(await lint(code, TSX)).toEqual([])
  })

  test("permite variável de token em style", async () => {
    expect(
      await lint(`export const X = () => <div style={{ color: "var(--text)" }} />\n`, TSX),
    ).toEqual([])
  })

  test.each(["button", "input", "select", "textarea", "table"])(
    "tela não cria <%s> cru",
    async (el) => {
      expect(await lint(`export default function P() { return <${el} /> }\n`, SCREEN)).toContain(
        "react/forbid-elements",
      )
    },
  )

  test("componentes de ui podem usar elementos crus", async () => {
    expect(
      await lint(`export const B = () => <button />\n`, "components/ui/__fixture__.tsx"),
    ).toEqual([])
  })

  test.each([
    [`import { toast } from "sonner"`, SCREEN],
    [`import { cn } from "cn"`, TSX],
    [`import { Dialog } from "radix-ui"`, SCREEN],
    [`import { Slot } from "@radix-ui/react-slot"`, TSX],
    [`import { useTable } from "@tanstack/react-table"`, SCREEN],
    [`import { toast } from "sonner"`, "components/ui/__fixture__.tsx"],
    [`import { useTable } from "@tanstack/react-table"`, "components/ui/__fixture__.tsx"],
    [`import { Dialog } from "radix-ui"`, "components/erp/data-table.tsx"],
    [`import { cn } from "cn"`, "components/ui/__fixture__.tsx"],
    [`export { toast } from "sonner"`, SCREEN],
  ])("bloqueia %s fora do lugar permitido", async (imp, file) => {
    expect(await lint(`${imp}\nexport {}\n`, file)).toContain("no-restricted-imports")
  })

  test.each([
    [`import { Dialog } from "radix-ui"`, "components/ui/__fixture__.tsx"],
    [`import { useTable } from "@tanstack/react-table"`, "components/erp/data-table.tsx"],
    [`import { toast } from "sonner"`, "lib/notify.ts"],
    [`import { toast } from "sonner"`, "components/ui/sonner.tsx"],
    [`import { Slot } from "radix-ui"`, "components/ui/sonner.tsx"],
  ])("permite %s no lugar certo", async (imp, file) => {
    const rules = await lint(`${imp}\nexport {}\n`, file)
    expect(rules).not.toContain("no-restricted-imports")
  })
})
