# Argos — regras para agentes

Frontend do ERP de clínica de optometria (Next.js App Router, Tailwind CSS v4, shadcn/ui, TypeScript). A API fica em `../argos-api`.

@DESIGN.md
@../AGENTS.md

O estado do trabalho em andamento (passos do roteiro, pendências) está em `.claude/HANDOFF.md`. Leia quando for continuar o roteiro.

## Antes de qualquer UI

1. Leia `DESIGN.md`. Ele é a fonte de verdade de identidade, tokens e padrões clínicos.
2. Planeje a composição da tela antes de codar: quais componentes existentes, em que ordem, quais estados (vazio, carregando, erro). Mostre o plano.
3. Faltou um padrão? **Pare e pergunte.** Registre no gap register (`DESIGN.md` §11) em vez de improvisar. Hoje faltam, entre outros: padrão de formulário (campo com rótulo, ajuda e erro), `Textarea`, máscara de telefone e busca global (⌘K).

## Componentes

Use só o que existe. Nunca recrie um componente de `components/ui`.

| Pasta                 | Conteúdo                                                                                                                                       |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `components/ui`       | `Badge`, `Button`, `Checkbox`, `Combobox`, `Command`, `Dialog`, `Input`, `Label`, `Popover`, `Select`, `Sheet`, `Table`, `Tabs`, `Toaster`, `Tooltip`. Único lugar com primitivas Radix. |
| `components/clinical` | `StatusBadge`, `ClinicalAlert`, `ResultValue`, `VisualAcuity`, `RefractionGrid`, `PatientStoryboard`                                            |
| `components/erp`      | `AppShell`, `AppSidebar`, `PageHeader`, `DataTable`, `EmptyState`, `ErrorState`, `LoadingState`                                                |
| `lib/`                | Formatação pt-BR, refração e AV, status, `notify`, configuração da clínica, `cn`                                                               |

- Telas em `app/` não criam `<button>`, `<input>`, `<select>`, `<textarea>` nem `<table>` (lint).
- `cn` vem de `@/lib/utils`.
- Componentes clínicos leem a configuração da clínica: envolva a árvore com `ClinicSettingsProvider` (sem ele valem os padrões: cilindro negativo, Snellen).
- `"use client"` só no componente que precisa de estado ou evento; páginas ficam no servidor quando possível.
- Referência visual: `/dev/ui` e `/dev/agenda` (`npm run dev`).

### DataTable

- `columns` com referência estável (escopo do módulo ou `useMemo`).
- Lista paginada pela API: `manual={{ rowCount }}` com `sorting`/`onSortingChange` e `pagination`/`onPaginationChange` controlados. Ordenação e paginação acontecem na API; a tabela só exibe a página recebida.

### Adicionar ou alterar um componente

Só depois de aprovado (ver "Faltou um padrão?").

1. Pasta: base genérica em `components/ui`; domínio de optometria em `components/clinical`; estrutura de tela em `components/erp`.
2. Do shadcn: `npx shadcn add <nome>`, depois troque `from "cn"` por `from "@/lib/utils"` e adapte aos tokens (sem `dark:`, sem cor com opacidade, sem `ring` próprio).
3. Padrão: `data-slot`, variantes com `cva`, classes com `cn`, rótulos em português.
4. Teste em `*.test.tsx` ao lado (Testing Library + `axe`).
5. Exemplo em `/dev/ui`.

## Estilo

- Só tokens semânticos: `bg-surface`, `text-text-muted`, `border-border-strong`, `h-control`, `shadow-popover`…
- O lint barra: classe fora do tema, cores do Tailwind padrão (`bg-red-500`, `text-white`), valores e propriedades arbitrárias (`w-[300px]`, `bg-[#…]`), variável livre em classe (`bg-(--x)`) e cor fixa em `style` ou em `fill`/`stroke`.
- Também proibido, sem lint: classe montada por concatenação (`"w-" + n`), `outline-none` sem substituto de foco, e `eslint-disable` para contornar o design system.
- Permitido: variantes arbitrárias (`data-[state=open]:`, `[&_svg]:`) e variáveis do Radix (`w-(--radix-…)`).
- Token novo: edite `tokens/tokens.json` → `npm run tokens` → documente no `DESIGN.md`. Nunca edite `app/tokens.css`.

## Regras clínicas

- `clinical-critical` só para risco ao paciente (alergia, PIO crítica, encaminhamento). Erro de formulário e ação destrutiva usam `danger`.
- Status e anormalidade nunca só por cor: ícone, seta ou texto.
- Refração: use `lib/optometry/refraction.ts`. Armazenamento sempre em cilindro negativo; exibição e entrada na convenção da clínica. Não reimplemente parse, formatação, limites nem transposição.
- Pendente de validação com optometrista: convenção do cilindro (D9), regra "erro até transpor" e limites de refração (`DESIGN.md` §4).

## Privacidade (LGPD)

- Nenhum dado de paciente em `<title>`, URL, query string, toast, notificação do navegador ou `console`. Use IDs opacos na URL.
- Toast só por `notify` (`lib/notify.ts`), com mensagens fixas do catálogo (lint barra `toast` direto).
- CPF mascarado por padrão (`maskCPF`). Revelar é ação explícita.
- `ErrorState` nunca recebe `error.message` nem resposta da API.
- Nada de request a CDN de terceiros (fontes e assets são locais).

## Segurança (CSP)

- A CSP de produção (`lib/security-headers.ts`, aplicada em `proxy.ts`) só executa script com nonce e só aceita `<style>` com nonce ou hash conhecido. Toda página é renderizada por request para receber o nonce.
- Proibido: `<script>` inline, `dangerouslySetInnerHTML` com script ou estilo, `eval`, e afrouxar a CSP (`'unsafe-inline'` em script, `'unsafe-eval'` em produção).
- Biblioteca que injeta `<style>`: leia o nonce de `globalThis.__webpack_nonce__` (definido por `CspNonce` no layout) ou, se o CSS for fixo, registre o hash com teste, como o do sonner.
- Mudou dependência de UI? Verifique em `npm run build && npx next start` que o console não mostra violação de CSP.

## Verificação

Rode `npm run check` antes de entregar: tokens, lint, tipos, Prettier e testes.
