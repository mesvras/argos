# HANDOFF — Argos (design system)

> Leia este arquivo e o `.claude/DESIGN.md` antes de qualquer ação. `DESIGN.md` é a fonte de verdade de design; este arquivo é o estado do trabalho.

## Contexto

ERP para clínica de **optometria**. Este repositório é o **frontend**; a API está em `../argos-api`.
Usuário primário: **optometristas** (prontuário, leitura rápida entre consultas). Escopo só clínico: a ordem de serviço é a especificação da lente enviada à ótica; venda de óculos fica em ferramenta separada.

Roteiro de 5 passos para tornar o design system legível por máquina, de modo que agentes componham com peças definidas em vez de inventar UI:

1. ✅ Identidade visual + tokens
2. ⏭️ Design system em código (shadcn customizado + componentes core + regras para agente)
3. Dar "olhos" e restrições ao agente (Storybook, skills, MCP)
4. Fluxo de construção de telas (planejar → compor → critique → Playwright)
5. Gap register vivo (evitar improviso)

Stack: **Next.js (App Router, `app/` na raiz) + Tailwind CSS v4 + shadcn/ui**, TypeScript. Design system em `components/` (sem monorepo).

## Decisões fechadas (não reabrir sem o usuário)

| Tema         | Decisão                                                                   |
| ------------ | ------------------------------------------------------------------------- |
| Tom          | Clínico sóbrio                                                            |
| Referências  | NHS Design System + Linear + Stripe Dashboard; Epic só para padrões (Storyboard) |
| Cor          | OKLCH; primary petróleo (h=225); neutros quentes (h=80)                   |
| Alertas      | `clinical-critical` (carmim, h=8) separado de `danger` (vermelho, h=27)   |
| Fonte        | Atkinson Hyperlegible Next + Mono, self-hosted via `@fontsource-variable` |
| Densidade    | default: controle 32px / linha 36px                                       |
| Tema         | Light-only na v1                                                          |
| Tokens       | DTCG 2025.10 em `tokens/tokens.json` = fonte de verdade                   |
| Ícones       | Lucide, stroke 1.5                                                        |
| Storybook    | Passo 3                                                                   |

Racional completo em `.claude/DESIGN.md` §12.

## Estado atual dos arquivos

```
.claude/DESIGN.md         identidade, regras, padrões clínicos, LGPD, gap register
.claude/HANDOFF.md        este arquivo
tokens/tokens.json        DTCG 2025.10 — FONTE DE VERDADE
scripts/build-tokens.mjs  valida (gamut sRGB, pares WCAG, Δmatiz clinical×danger) e gera app/tokens.css
app/tokens.css            GERADO — não editar
app/globals.css           @import tailwind + tokens; base; utilitários h-control/h-row, duration-*, prose-clinical
app/layout.tsx            fontes self-hosted, lang pt-BR
docs/specimen.html        preview estático (descartável)
```

## Como os tokens chegam ao Tailwind

- `:root` → `--primitive-*` (não viram utilitário) e semânticos (`--surface`, `--primary`…), mais aliases shadcn (`--background: var(--canvas)` etc.).
- `@theme inline` zera `--color-*`, `--font-*`, `--text-*`, `--font-weight-*`, `--radius-*`, `--shadow-*`, `--ease-*` e redefine só com nossos tokens.
- Escala de espaçamento padrão do Tailwind (`--spacing`) mantida.
- Para adicionar token: editar `tokens.json` → `npm run tokens` → documentar no `DESIGN.md` → se for cor, adicionar par de contraste no script.

## Passo 2 — sub-passos

| #   | Sub-passo                                                      | Estado    |
| --- | -------------------------------------------------------------- | --------- |
| 2a  | Mesclar scaffold Next + tokens                                 | ✅ feito  |
| 2a′ | Adaptar `DESIGN.md` à optometria                               | ✅ feito  |
| 2b  | shadcn init (new-york, CSS vars) sem sobrescrever `globals.css` | pendente  |
| 2c  | Componentes base em `components/ui`                            | pendente  |
| 2d  | Componentes clínicos/ERP + helpers pt-BR                       | pendente  |
| 2e  | Lint anti-improviso                                            | pendente  |
| 2f  | `.claude/CLAUDE.md` + gap register                             | pendente  |
| 2g  | Cabeçalhos de segurança (CSP, Referrer-Policy, noindex…)       | pendente  |

Detalhes de cada sub-passo:

- **2b** — o init tenta reescrever `globals.css` com `:root`/`@theme` próprios: descartar; aliases já cobrem as variáveis do shadcn. Conferir que `--radius-*` do shadcn não reaparece.
- **2c** — button (primary, secondary, outline, ghost, danger-outline, danger), input, select, combobox, checkbox, dialog, sheet, popover, tooltip, tabs, table, badge, toast (sonner, sem dado de paciente). Aplicar `h-control`, `rounded-md`, `text-sm`, `duration-fast`, `ease-standard`.
- **2d** — `PatientStoryboard`, `ClinicalAlert`, `StatusBadge`, `DataTable` (TanStack), `PageHeader`, `AppSidebar`, `EmptyState`, `ErrorState`, `LoadingState`, `ResultValue`, helpers pt-BR (`formatDecimal`, `formatDate`, `maskCPF`); `RefractionGrid`, `VisualAcuity` (spec em `DESIGN.md` §7).
- **2e** — bloquear classes arbitrárias, hex/rgb em `className`/`style`, imports de `Button/Input/Table` fora de `@/components/ui`. Candidato: `eslint-plugin-better-tailwindcss` + `no-restricted-syntax`/`no-restricted-imports`; fallback: grep no CI.
- **2f** — regras: seguir `DESIGN.md`; importar de `@/components/ui` / `@/components/clinical`; só tokens semânticos; `clinical-critical` só para risco ao paciente; nenhum dado de paciente em título, URL, toast, console; faltou padrão → gap register e perguntar; planejar composição antes de codar tela.

- **2g** — `poweredByHeader: false`; CSP com nonce (`default-src 'self'`); `Referrer-Policy: no-referrer`; `X-Content-Type-Options: nosniff`; `frame-ancestors 'none'`; `Permissions-Policy`; `robots` noindex; `NEXT_TELEMETRY_DISABLED=1`.

## Pendências

- Tailwind ligado só via Turbopack; Storybook/Vitest (Passo 3) exigirão `@tailwindcss/postcss`.

- Layout de impressão (receita, ordem de serviço, atestado) — requisitos CBO e legislação de optometria ainda não levantados.

## Preferências do usuário

- Responder em **português**, conciso e preciso; explicar causa raiz.
- Preferir edições pontuais a reescritas completas.
- Tabelas/matrizes no chat em bloco de código com colunas alinhadas.
- Avançar **passo a passo**, confirmando ao fim de cada passo.
- Foco em AppSec: requisitos de segurança/LGPD são relevantes.
