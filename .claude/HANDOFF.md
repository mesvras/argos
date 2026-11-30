# HANDOFF — Argos (design system)

> Leia este arquivo e o `.claude/DESIGN.md` antes de qualquer ação. `DESIGN.md` é a fonte de verdade de design; este arquivo é o estado do trabalho.

## Contexto

ERP para clínica de **optometria**. Este repositório é o **frontend**; a API está em `../argos-api`.
Usuário primário: **optometristas** (prontuário, leitura rápida entre consultas). Escopo só clínico: a ordem de serviço é a especificação da lente enviada à ótica; venda de óculos fica em ferramenta separada.

Roteiro de 5 passos para tornar o design system legível por máquina, de modo que agentes componham com peças definidas em vez de inventar UI:

1. ✅ Identidade visual + tokens
2. ✅ Design system em código (shadcn customizado + componentes core + regras para agente)
3. ⏭️ Dar "olhos" e restrições ao agente (Storybook, skills, MCP)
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
components/ui/            componentes base customizados (shadcn new-york)
components/erp/           AppShell, AppSidebar (cookie argos_sidebar), PageHeader, DataTable (TanStack Table v9), estados vazio/erro/carregando
components/clinical/      StatusBadge, ClinicalAlert, ResultValue, VisualAcuity, RefractionGrid, PatientStoryboard
lib/                      formatação pt-BR, optometria (refração, AV), status, notify, configuração da clínica
app/dev/ui/, app/dev/agenda/  referência visual e tela de exemplo (404 em produção)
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
| 2b  | shadcn init (new-york, CSS vars) sem sobrescrever `globals.css` | ✅ feito  |
| 2c  | Componentes base em `components/ui`                            | ✅ feito  |
| 2d  | Componentes clínicos/ERP + helpers pt-BR                       | ✅ feito  |
| 2d1 | Lógica de domínio (formatação, refração, AV, status, notify, config da clínica) | ✅ feito  |
| 2d2 | Componentes clínicos (`components/clinical`)                    | ✅ feito  |
| 2d3 | Componentes de ERP (`components/erp`)                           | ✅ feito  |
| 2e  | Lint anti-improviso                                            | ✅ feito  |
| 2f  | `.claude/CLAUDE.md` + gap register                             | ✅ feito  |
| 2g  | Cabeçalhos de segurança (CSP, Referrer-Policy, noindex…)       | pendente  |

Detalhes de cada sub-passo:

- **2b** — feito sem `shadcn init` (CLI 4.x passou a usar presets): `components.json` escrito à mão, estilo new-york. `shadcn add` importa `cn` do pacote npm `cn`, que não conhece nossas escalas (`h-control`, `text-reading`, `duration-*`): **sempre trocar para `@/lib/utils`** (regra de lint no 2e). `dark:` desligado por `@custom-variant dark` (light-only).
- **2c** — button (primary, secondary, outline, ghost, danger-outline, danger), input, select, combobox, checkbox, dialog, sheet, popover, tooltip, tabs, table, badge, toast (sonner, sem dado de paciente). Aplicar `h-control`, `rounded-md`, `text-sm`, `duration-fast`, `ease-standard`.
- **2d** — `PatientStoryboard`, `ClinicalAlert`, `StatusBadge`, `DataTable` (TanStack), `PageHeader`, `AppSidebar`, `EmptyState`, `ErrorState`, `LoadingState`, `ResultValue`, helpers pt-BR (`formatDecimal`, `formatDate`, `maskCPF`); `RefractionGrid`, `VisualAcuity` (spec em `DESIGN.md` §7).
- **2e** — `eslint-plugin-better-tailwindcss` (classe fora do tema, valor arbitrário, variável livre, paleta padrão) + `no-restricted-syntax` (cor em `style`/`fill`/`stroke`) + `react/forbid-elements` (elementos crus em `app/`) + `no-restricted-imports` (Radix só em `components/ui`, TanStack só no `DataTable`, `toast` só no `notify`, pacote `cn` banido). Regras provadas em `tests/lint`.
- **2f** — regras: seguir `DESIGN.md`; importar de `@/components/ui` / `@/components/clinical`; só tokens semânticos; `clinical-critical` só para risco ao paciente; nenhum dado de paciente em título, URL, toast, console; faltou padrão → gap register e perguntar; planejar composição antes de codar tela.

- **2g** — `poweredByHeader: false`; CSP com nonce (`default-src 'self'`); `Referrer-Policy: no-referrer`; `X-Content-Type-Options: nosniff`; `frame-ancestors 'none'`; `Permissions-Policy`; `robots` noindex; `NEXT_TELEMETRY_DISABLED=1`.

## Verificação

`npm run check` roda tokens:check, lint (regras do design system), tsc, Prettier e testes. Rodar antes de entregar qualquer mudança.

## Pendências

- **Validar D9 com optometrista cliente** (canônico negativo; exibição configurável por clínica, padrão negativo). Provisório até lá, junto com a regra "erro até transpor" e os limites de refração. Lógica isolada em `lib/optometry/refraction.ts`.

- Tailwind ligado só via Turbopack; o Storybook (Passo 3) vai exigir `@tailwindcss/postcss`.

- Layout de impressão (receita, ordem de serviço, atestado) — requisitos CBO e legislação de optometria ainda não levantados.

## Preferências do usuário

- Responder em **português**, conciso e preciso; explicar causa raiz.
- Preferir edições pontuais a reescritas completas.
- Tabelas/matrizes no chat em bloco de código com colunas alinhadas.
- Avançar **passo a passo**, confirmando ao fim de cada passo.
- Foco em AppSec: requisitos de segurança/LGPD são relevantes.
