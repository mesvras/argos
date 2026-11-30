import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import betterTailwind from "eslint-plugin-better-tailwindcss"
import { getDefaultSelectors } from "eslint-plugin-better-tailwindcss/defaults"

const TOAST = {
  name: "sonner",
  importNames: ["toast"],
  message: "Use notify de @/lib/notify: toast só com mensagens fixas (LGPD).",
}
const CN_PACKAGE = {
  name: "cn",
  message: 'Use cn de "@/lib/utils": o pacote "cn" não conhece as escalas do tema.',
}
const RADIX = {
  group: ["radix-ui", "@radix-ui/*"],
  message: "Primitivas Radix só em components/ui. Importe o componente de @/components/ui.",
}
const TANSTACK_TABLE = {
  group: ["@tanstack/react-table", "@tanstack/table-core"],
  message: "Use DataTable de @/components/erp/data-table.",
}

function restrictedImports({ toast = true, radix = true, tanstack = true } = {}) {
  return [
    "error",
    {
      paths: [...(toast ? [TOAST] : []), CN_PACKAGE],
      patterns: [...(radix ? [RADIX] : []), ...(tanstack ? [TANSTACK_TABLE] : [])],
    },
  ]
}

const COLOR_FUNCTION = "\\b(rgba?|hsla?|hwb|oklch|oklab|lab|lch|color|color-mix|light-dark)\\("
const COLOR_LITERAL = `/(?<!url\\()#[0-9a-fA-F]{3,8}\\b|${COLOR_FUNCTION}/`
const COLOR_PROPERTY = "/color|background|border|fill|stroke|outline|shadow|caret|accent/i"
const TOKEN_OR_KEYWORD = "/^(var\\(--.+\\)|none|transparent|currentColor|inherit|initial|unset|0)$/"
const COLOR_ATTRIBUTE = "/^(fill|stroke|color|stopColor|floodColor|lightingColor)$/"

const UTILITY_START = String.raw`(^|:)!?`
const UTILITY_END = String.raw`(\/[^\s:]+)?!?$`
const ARBITRARY_VALUE = String.raw`${UTILITY_START}-?[a-z0-9-]+-\[[^\]]*\]${UTILITY_END}`
const ARBITRARY_PROPERTY = String.raw`${UTILITY_START}\[[a-z-]+:[^\]]*\]!?$`
const FREE_VARIABLE = String.raw`${UTILITY_START}-?[a-z0-9-]+-\((?!--radix-)[^)]*\)${UTILITY_END}`
const DEFAULT_PALETTE = String.raw`${UTILITY_START}(bg|text|border(-[xytrblse])?|ring(-offset)?|inset-ring|inset-shadow|drop-shadow|text-shadow|fill|stroke|from|to|via|outline|decoration|divide|placeholder|caret|accent|shadow)-(slate|gray|zinc|neutral|stone|mauve|olive|mist|taupe|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)(-\d+)?${UTILITY_END}`

const CLASS_ATTRIBUTES = {
  kind: "attribute",
  name: "^(\\w+ClassName|classNames)$",
  match: [{ type: "strings" }, { type: "objectValues" }],
}

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "better-tailwindcss": betterTailwind },
    settings: {
      "better-tailwindcss": {
        entryPoint: "app/globals.css",
        selectors: [...getDefaultSelectors(), CLASS_ATTRIBUTES],
      },
    },
    rules: {
      "better-tailwindcss/no-unknown-classes": ["error", { ignore: ["^group$"] }],
      "better-tailwindcss/no-conflicting-classes": "error",
      "better-tailwindcss/no-duplicate-classes": "error",
      "better-tailwindcss/no-restricted-classes": [
        "error",
        {
          restrict: [
            {
              pattern: ARBITRARY_VALUE,
              message:
                "Valor arbitrário proibido: use um token do tema (.claude/DESIGN.md). Variáveis do Radix use como w-(--radix-…).",
            },
            {
              pattern: ARBITRARY_PROPERTY,
              message: "Propriedade arbitrária proibida: use um utilitário do tema.",
            },
            {
              pattern: FREE_VARIABLE,
              message:
                "Variável livre em classe proibida: use o utilitário do token (bg-surface). Só --radix-* é permitido.",
            },
            {
              pattern: DEFAULT_PALETTE,
              message: "Cor fora do tema: use um token semântico (bg-surface, text-text-muted…).",
            },
          ],
        },
      ],
      "no-restricted-imports": restrictedImports(),
      "no-restricted-syntax": [
        "error",
        {
          selector: `JSXAttribute[name.name='style'] Literal[value=${COLOR_LITERAL}]`,
          message: "Cor fixa em style: use var(--token) de um token semântico.",
        },
        {
          selector: `JSXAttribute[name.name='style'] TemplateElement[value.raw=${COLOR_LITERAL}]`,
          message: "Cor fixa em style: use var(--token) de um token semântico.",
        },
        {
          selector: `JSXAttribute[name.name='style'] Property[key.name=${COLOR_PROPERTY}] > Literal:not([value=${TOKEN_OR_KEYWORD}])`,
          message: "Propriedade de cor em style só aceita var(--token).",
        },
        {
          selector: `JSXAttribute[name.name='style'] Property[key.name=${COLOR_PROPERTY}] > TemplateLiteral`,
          message: "Propriedade de cor em style só aceita var(--token).",
        },
        {
          selector: `JSXAttribute[name.name=${COLOR_ATTRIBUTE}] > Literal:not([value=${TOKEN_OR_KEYWORD}])`,
          message: "Cor fixa em atributo: use currentColor ou var(--token).",
        },
        {
          selector: "JSXAttribute[name.name='style'] > JSXExpressionContainer > Identifier",
          message: "Passe o objeto de style inline para que o lint verifique as cores.",
        },
      ],
    },
  },
  {
    files: ["app/**/*.tsx"],
    rules: {
      "react/forbid-elements": [
        "error",
        {
          forbid: ["button", "input", "select", "textarea", "table"].map((element) => ({
            element,
            message: `Telas não criam <${element}> cru: use o componente de @/components/ui.`,
          })),
        },
      ],
    },
  },
  {
    files: ["components/ui/**"],
    ignores: ["components/ui/sonner.tsx"],
    rules: { "no-restricted-imports": restrictedImports({ radix: false }) },
  },
  {
    files: ["components/ui/sonner.tsx"],
    rules: { "no-restricted-imports": restrictedImports({ radix: false, toast: false }) },
  },
  {
    files: ["components/erp/data-table.tsx"],
    rules: { "no-restricted-imports": restrictedImports({ tanstack: false }) },
  },
  {
    files: ["lib/notify.ts", "lib/notify.test.ts"],
    rules: { "no-restricted-imports": restrictedImports({ toast: false }) },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", ".storybook/static/**"]),
])

export default eslintConfig
