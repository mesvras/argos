# Argos

Frontend do ERP de gestão de clínicas de optometria. A API fica no repositório `argos-api`.

## Stack

Next.js (App Router), React, Tailwind CSS v4, shadcn/ui, TanStack Table e TypeScript. Testes com Vitest e Testing Library.

## Desenvolvimento

Requer Node.js 22 ou mais recente.

```bash
npm install
npm run dev
```

Variáveis de ambiente:

| Variável                    | Uso                                                                                                                                     |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`       | URL da API (https em produção). A origem entra no `connect-src` da CSP; valor inválido impede a resposta. Definida no momento do build. |
| `NEXT_TELEMETRY_DISABLED=1` | Desliga a telemetria do Next.js. Defina no CI e no servidor.                                                                            |

A CSP de produção usa `upgrade-insecure-requests`: para rodar `npm run build && npx next start` localmente, use um navegador que isente `localhost` (Chrome, Firefox).

Em desenvolvimento, `/dev/ui` mostra os componentes e `/dev/agenda` mostra uma tela de exemplo. As duas rotas não existem em produção.

## Comandos

| Comando                | Função                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `npm run check`        | Roda tokens, lint, tipos, formatação e testes. Use antes de enviar mudanças.         |
| `npm run storybook`    | Catálogo de componentes em `localhost:6006` (só desenvolvimento local; não publicar) |
| `npm test`             | Testes unitários e de componentes                                                    |
| `npm run lint`         | ESLint, incluindo as regras do design system                                         |
| `npm run format`       | Formata o código com Prettier                                                        |
| `npm run tokens`       | Valida os tokens e gera `app/tokens.css`                                             |
| `npm run tokens:check` | Só valida os tokens. O build executa esta verificação.                               |

## Estrutura

| Pasta                 | Conteúdo                                                               |
| --------------------- | ---------------------------------------------------------------------- |
| `app/`                | Rotas, layout e estilos globais                                        |
| `components/ui`       | Componentes base do design system                                      |
| `components/clinical` | Componentes clínicos: refração, acuidade, alertas, resumo do paciente  |
| `components/erp`      | Estrutura da aplicação, cabeçalho de página, tabela de dados e estados |
| `lib/`                | Formatação pt-BR, regras de optometria, status e notificações          |
| `tokens/`             | Tokens de design (DTCG), fonte de verdade das cores e escalas          |

## Design system

`.claude/DESIGN.md` documenta a identidade visual, os padrões clínicos e as regras de privacidade. O lint impede o uso de cores, classes e componentes fora do design system.
