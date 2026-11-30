# DESIGN.md — Argos, ERP de clínica de optometria

> Fonte de verdade da identidade visual. Humanos e agentes (Claude Code, Cursor) devem seguir este documento **estritamente**.
> Valores concretos vivem em `tokens/tokens.json` (DTCG 2025.10). Este arquivo explica **o porquê** e **quando usar**.
> Se algo necessário não existe aqui, **não improvise**: registre no [Gap register](#11-gap-register) e pergunte.

---

## 1. Identidade

**Tom:** clínico sóbrio. Sério sem ser frio, preciso sem ser burocrático. A interface some; o paciente e o dado aparecem.

**Usuário primário:** optometristas, lendo e registrando entre consultas. Otimizamos para **leitura rápida, baixo erro e pouca carga visual** em uso prolongado.

| Perfil       | Uso                                                                  |
| ------------ | -------------------------------------------------------------------- |
| Optometrista | Exame, prontuário, receita, ordem de serviço                          |
| Recepção     | Agenda, cadastro de paciente, check-in                               |
| Financeiro   | Cobrança de consultas (futuro). Sem venda de produtos                |

**Fora do escopo:** venda de óculos e lentes, estoque e operação de ótica. Uma ferramenta separada cobre essa área. A **ordem de serviço** do Argos é um documento clínico: a especificação da lente que o optometrista envia à ótica.

### Referências

| Referência        | O que tomamos                                                             | O que rejeitamos                         |
| ----------------- | ------------------------------------------------------------------------- | ---------------------------------------- |
| NHS Design System | Tom, acessibilidade, padrões de alerta, clareza de linguagem              | Densidade baixa (é para cidadão)         |
| Linear            | Densidade, tipografia precisa, ⌘K, atalhos, movimento discreto            | Dark mode padrão, cinza sobre cinza      |
| Stripe Dashboard  | Tabelas, números alinhados, status consistentes, timeline de eventos     | —                                        |
| Epic (só padrões) | Storyboard do paciente fixo à esquerda, informação em camadas (hover → detalhe) | Todo o visual                     |

**Anti-referências:** ERPs clínicos genéricos (gradientes, azul-hospital saturado, ícones coloridos em todo lugar, cards com sombra pesada, dashboards "modernos" sem hierarquia).

---

## 2. Princípios

1. **Segurança clínica primeiro.** Nenhuma informação crítica depende só de cor. Alertas clínicos têm tokens reservados, ícone e texto.
2. **Um acento.** O petróleo (`primary`) marca ação e seleção. Todo o resto é neutro ou semântico.
3. **Bordas antes de sombras.** Hierarquia por borda, fundo e tipografia. Sombra só para camadas flutuantes (popover, dialog).
4. **Densidade com legibilidade.** Padrão `default` (controle 32px, linha 36px). Nunca abaixo de `compact`.
5. **Teclado primeiro.** Toda ação frequente tem atalho; foco sempre visível.
6. **Dado sensível é sensível também na tela.** Ver [§9](#9-privacidade-na-interface-lgpd).

---

## 3. Cor

### Arquitetura

```
primitive (oklch bruto)  →  semantic (papel)  →  aliases shadcn (--background, --primary…)
   NUNCA em componentes       ÚNICO nível usado       só para compatibilidade com shadcn/ui
```

O Tailwind tem as paletas padrão **removidas** (`--color-*: initial`). `bg-red-500`, `text-gray-700` etc. **não existem**. Só existem utilitários dos tokens semânticos: `bg-surface`, `text-text-muted`, `border-border-strong`, `bg-clinical-critical-subtle`…

### Tokens semânticos

| Token                                | Uso                                                       |
| ------------------------------------ | --------------------------------------------------------- |
| `canvas`                             | Fundo da aplicação (levemente quente, reduz ofuscamento)  |
| `surface`                            | Cards, painéis, tabelas, inputs                           |
| `surface-sunken`                     | Cabeçalho de tabela, áreas recuadas, botão secundário     |
| `surface-hover`                      | Hover de linha/item                                       |
| `surface-selected`                   | Linha/item selecionado                                    |
| `text` / `text-muted`                | Texto principal / secundário (rótulos, metadados)         |
| `text-placeholder` / `text-disabled` | Placeholder (≥ 4.5:1) / desabilitado (isento de contraste) |
| `border` / `border-strong`           | Divisória decorativa / borda de input (≥ 3:1)             |
| `focus-ring`                         | Anel de foco (≥ 3:1)                                      |
| `primary` (+`-hover`, `-fg`, `-subtle`, `-subtle-fg`) | Ação principal, links, seleção           |
| `scrim`                              | Fundo escurecido atrás de dialog e sheet                  |

**Status do sistema** — `danger`, `warning`, `success`, `info`. Cada um tem 6 variantes:

| Sufixo        | Uso                                          |
| ------------- | -------------------------------------------- |
| *(nenhum)*    | Preenchimento sólido                         |
| `-fg`         | Texto sobre o sólido                         |
| `-subtle`     | Fundo suave (badge, banner)                  |
| `-subtle-fg`  | Texto sobre o fundo suave                    |
| `-border`     | Borda do badge/banner                        |
| `-text`       | Texto colorido direto sobre `surface`/`canvas` |

`danger` tem também `danger-hover` (hover do botão danger sólido).

**Alertas clínicos** — `clinical-critical` (carmim) e `clinical-caution` (âmbar), mesmas 6 variantes.

### Regras de cor

- **Proibido:** hex, `rgb()`, `oklch()` e classes arbitrárias (`bg-[#…]`, `text-[…]`) em componentes. Use token.
- **`clinical-critical` é reservado** a risco ao paciente: alergia, PIO crítica, sinal que exige encaminhamento. Nunca para erro de formulário ou ação destrutiva — isso é `danger`.
- **Ação destrutiva** usa `danger` em botão outline/ghost por padrão; sólido só no passo de confirmação.
- **Nunca só cor:** status e anormalidade sempre com ícone, seta (↑ ↓) ou texto.
- `warning`/`clinical-caution` sólidos são claros: texto **escuro** (`-fg`). Não usar como cor de texto — use `-text`.
- Todo par de contraste é validado por `npm run tokens:check` (falha o build abaixo de WCAG AA).

---

## 4. Tipografia

**Família:** Atkinson Hyperlegible Next (UI e texto) + Atkinson Hyperlegible Mono (códigos).
Criada pelo Braille Institute para **distinguir caracteres confundíveis** (`1 l I`, `0 O`, `rn m`). Em clínica isso é requisito de segurança: valores de refração, eixo e códigos não podem ser mal lidos. Zero com barra é intencional.
Carregada self-hosted via `@fontsource-variable` (sem request a Google Fonts — ver §9).

| Token     | Tamanho | Altura de linha | Uso                                              |
| --------- | ------- | --------------- | ------------------------------------------------ |
| `3xl`     | 30      | 1.2             | Número de destaque em painel (raro)              |
| `2xl`     | 24      | 1.3             | Título de página (1 por tela)                    |
| `xl`      | 20      | 1.35            | Título de seção                                  |
| `lg`      | 18      | 1.4             | Subseção, nome do paciente no Storyboard         |
| `md`      | 16      | 1.5             | Título de card                                   |
| `reading` | 15      | 1.6             | Texto clínico longo (anamnese, observações do exame) — `.prose-clinical` |
| `base`    | 14      | 1.45            | **Padrão da interface**                          |
| `sm`      | 13      | 1.45            | Tabelas, metadados, botões                       |
| `xs`      | 12      | 1.4             | Legendas, cabeçalhos de grupo. Mínimo absoluto.  |

**Pesos:** `regular` 400, `medium` 500 (rótulos, botões), `semibold` 600 (títulos), `bold` 700 (raro).

**Regras:**
- Numerais **tabulares** globais (`tabular-nums`): valores de refração, medidas, datas e horários alinham.
- `font-mono` só para **códigos**: nº de prontuário, nº da ordem de serviço, carteirinha, lote da lente de contato. Não para valores numéricos.
- Texto clínico longo: `.prose-clinical` (15px, máx. 72ch).
- Formatação pt-BR: vírgula decimal (`11,8`), data `dd/mm/aaaa`, hora `HH:mm`, espaço entre número e unidade (`16 mmHg`).
- Refração:
  - Esfera, cilindro e adição: sinal sempre explícito, duas casas, passo 0,25 D (`+1,25`, `−0,75`). A exibição usa o sinal tipográfico `−` (U+2212). Na digitação, o campo aceita `-` e converte para `−`.
  - Zero por coluna: esfera `Plano`; cilindro vazio (sem eixo); adição vazia (sem adição).
  - Eixo: inteiro de 1 a 180 com `°` (`90°`). 0° é escrito como 180°. Só existe quando há cilindro.
  - Convenção do cilindro:
    - **Armazenamento sempre em cilindro negativo** (forma canônica): API, banco e cálculos.
    - **Exibição e entrada na convenção da clínica** (configuração por clínica: negativo, padrão, ou positivo). Trocar a configuração não altera dado gravado.
    - Receita externa na outra convenção é transposta na entrada (esfera + cilindro; cilindro com sinal oposto; eixo ± 90°, entre 1 e 180), com aviso visível de que houve transposição.
    - Lógica em `lib/optometry/refraction.ts` (`transpose`, `toCanonical`, `toConvention`). Não reimplementar.
  - A ordem de serviço informa a convenção de forma explícita.
  - DNP e altura: uma casa, em mm (`31,5 mm`).
  - Limites aceitos (provisórios, a validar com optometrista): esfera −30,00 a +30,00; cilindro −10,00 a +10,00; adição +0,25 a +4,00; eixo 1 a 180; DNP 20 a 40 mm; altura 10 a 40 mm. Fonte única: `LIMITS` e `MILLIMETER_LIMITS` em `lib/optometry/refraction.ts`.
- Sem caixa-alta em frases. `uppercase` só em rótulos de grupo `xs` com `tracking-wide`.

---

## 5. Espaço, raio e densidade

**Espaçamento:** escala padrão do Tailwind v4 (base 4px: `1`=4, `2`=8, `3`=12, `4`=16, `6`=24, `8`=32). Ritmo preferido: `2`, `3`, `4`, `6`.

**Raio:** `sm` 3px (badge), `md` 5px (controles, padrão), `lg` 8px (cards, dialogs), `full` (avatar). Nada de cantos muito arredondados — sobriedade.

**Densidade:**

| Densidade     | Controle | Linha de tabela | Quando                                       |
| ------------- | -------- | --------------- | -------------------------------------------- |
| `compact`     | 28px     | 32px            | Tabelas longas, telas administrativas        |
| `default`     | 32px     | 36px            | **Padrão**                                   |
| `comfortable` | 40px     | 44px            | Tablet/toque, telas usadas pelo paciente     |

Utilitários: `h-control`, `h-control-compact`, `h-control-comfortable`, `h-row`, `h-row-compact`, `h-row-comfortable`.

**Layout:** `--size-layout-sidebar` 224px (recolhida 56px), `--size-layout-storyboard` 288px, `--size-layout-header` 48px.

---

## 6. Elevação e movimento

**Elevação:** `shadow-popover` (menus, combobox, tooltip) e `shadow-overlay` (dialog, sheet). Cards **não** têm sombra — têm borda.

**Movimento:** `duration-fast` 120ms (hover, foco), `duration-base` 180ms (abrir popover), `duration-slow` 240ms (sheet). Curvas `ease-standard` (entrada) e `ease-exit` (saída). Sem bounce, sem spring.
**Alertas clínicos nunca animam** (nada de piscar/pulsar). `prefers-reduced-motion` zera transições.

---

## 7. Padrões clínicos

### PatientStoryboard
Coluna fixa à esquerda (288px) em **toda** tela dentro do contexto de um paciente. Ordem fixa:
1. Nome social (se houver) em destaque; nome de registro abaixo em `text-muted`.
2. Idade · sexo · nº prontuário (`font-mono`) · convênio + carteirinha.
3. **Alergias** (colírios, fármacos de diagnóstico, soluções de lente de contato) — bloco `clinical-critical-subtle` com ícone. Sem alergias: texto explícito "Nenhuma alergia conhecida" (ausência ≠ não informado; "Não informado" em `clinical-caution`).
4. Alertas de atenção (usuário de lente de contato com reavaliação vencida, gestação, diabetes, condição relevante) — `clinical-caution-subtle`.
5. Última refração resumida (OD acima de OE) e data do último exame.
Hover em item → detalhe; clique → navega. Em tela estreita, colapsa para faixa horizontal no topo.

### RefractionGrid
Grade de refração usada no exame, na receita e na ordem de serviço.
- Linhas: **OD sempre acima de OE**. Rótulo em texto, nunca só cor ou posição.
- Colunas: esfera, cilindro, eixo, adição, DNP, altura, AV com correção para longe. Colunas não usadas pelo documento ficam ocultas, não vazias. Outras medidas de AV (sem correção, perto) ficam no `VisualAcuity`, não na grade.
- Valores formatados conforme §4 e alinhados à direita.
- Edição por teclado: Tab percorre a linha OD e depois a OE. Valor fora do passo (0,25 D) ou eixo fora de 1–180 é erro de formulário (`danger`), não alerta clínico.
- Cilindro diferente de zero sem eixo, ou eixo sem cilindro, bloqueia a emissão do documento.
- Cilindro digitado na convenção oposta à da clínica é **erro de formulário** até a pessoa clicar em **Transpor**, que converte só as linhas afetadas e deixa um aviso persistente ("Valores transpostos de cilindro positivo"). A conversão nunca é silenciosa. **Desfazer transposição** existe até a próxima edição de refração.
- A convenção ativa aparece sempre junto da grade.

### VisualAcuity
- Notação Snellen (`20/20`) ou decimal (`1,0`), conforme configuração da clínica (a mesma da convenção do cilindro). Uma notação por tela. Valor guardado como denominador Snellen; decimal é derivado.
- Sempre informa: olho (OD, OE, AO), distância (longe, perto) e condição (sem correção, com correção).

### Ordem de serviço
Documento clínico com a especificação da lente que o optometrista envia à ótica. Conteúdo: `RefractionGrid` da receita, tipo de lente, tratamentos e observações. Não tem preço nem dado de venda. Layout de impressão: ver §11.

### Valores e resultados
- Aplica-se a medidas com faixa de referência, como a PIO (`16 mmHg`).
- Anormal: seta (↑ alto / ↓ baixo) + texto + `danger-text`. Crítico: `clinical-critical-text` + ícone.
- Sempre mostrar faixa de referência ao lado em `text-muted`.
- Valores alinhados à direita em tabela.

### Hierarquia de alerta

| Nível         | Token               | Exemplo                                                          | Interrompe o fluxo?         |
| ------------- | ------------------- | ---------------------------------------------------------------- | --------------------------- |
| Crítico       | `clinical-critical` | Usar colírio com alergia registrada; PIO acima do limite; sinal que exige encaminhamento ao oftalmologista | Sim — confirmação explícita |
| Atenção       | `clinical-caution`  | Lente de contato com reavaliação vencida, gestante, diabetes     | Não — banner persistente    |
| Informativo   | `info`              | Retorno agendado, documento pendente de assinatura               | Não                         |

### Status

Um mapa central define status → token, ícone e rótulo. Status nunca usa só cor.

| Domínio    | Status                                                                 |
| ---------- | ---------------------------------------------------------------------- |
| Consulta   | agendada, confirmada, em atendimento, concluída, faltou, cancelada     |
| Documento  | rascunho, pendente de assinatura, emitido, cancelado                   |

Evitar fadiga de alerta: crítico só quando há risco real; nunca para avisos operacionais.

---

## 8. Acessibilidade

Meta: **WCAG 2.2 AA**.
- Contraste: texto ≥ 4.5:1, borda de input e foco ≥ 3:1 — validado em CI (`tokens:check`).
- Foco visível sempre (`:focus-visible`, anel `focus-ring` 2px + offset 2px). Proibido `outline-none` sem substituto.
- Alvo mínimo 24×24px (2.5.8); controles `compact` (28px) atendem.
- Tamanhos em `rem` — zoom do navegador e preferência de fonte do usuário são respeitados.
- Rótulos visíveis em todo campo (placeholder não é rótulo).
- Campo de texto tem sempre fundo `surface`, também quando está dentro de área `surface-sunken`. Motivo: `text-placeholder` sobre `surface-sunken` fica abaixo de 4.5:1.

---

## 9. Privacidade na interface (LGPD)

Dados de saúde são **dados pessoais sensíveis** (LGPD art. 5º II, art. 11). A UI é superfície de vazamento:
- **Nada de dado do paciente** em `<title>`, URL/query string, toast, notificação do navegador ou log do console. Use IDs opacos na URL.
- CPF e telefone **mascarados por padrão** (`***.456.789-**`); revelar é ação explícita (e auditável no back-end).
- Bloqueio de sessão por inatividade cobre a tela inteira (sem "espiar" o conteúdo por trás com blur fraco).
- Fontes e assets **self-hosted**: sem requests a CDNs de terceiros a partir de telas com dado de paciente.
- Impressão (receita, ordem de serviço, atestado) só do conteúdo necessário.
- CSP estrita: script só com nonce (`'strict-dynamic'`); `<style>` só com nonce ou hash conhecido; páginas sem cache (`no-store`) e fora de buscadores.
- Valores de refração e ordem de serviço também são dado de saúde: nunca em URL, toast ou notificação.
- Toast só por `notify` (`lib/notify.ts`), que aceita apenas mensagens fixas do catálogo. Nunca chamar `toast()` do sonner direto.

---

## 10. Pipeline de tokens

```
tokens/tokens.json  ──(npm run tokens)──►  app/tokens.css  ──(@import)──►  app/globals.css
   fonte de verdade      valida gamut + contraste           NÃO editar           base + utilitários
```

- `npm run tokens` — valida e gera `app/tokens.css`.
- `npm run tokens:check` — só valida (CI). Falha com cor fora de sRGB, contraste abaixo de AA ou `clinical-critical` indistinguível de `danger`.
- **Adicionar token:** edite `tokens.json` → rode `npm run tokens` → documente aqui → se for cor, adicione o par de contraste em `scripts/build-tokens.mjs`.

Fontes em `app/layout.tsx`:
```ts
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource-variable/atkinson-hyperlegible-mono/wght.css";
import "./globals.css";
```

---

## 11. Gap register

Padrões ainda **não definidos**. Agentes: se precisar de um destes, **pare e pergunte**.

| Item                                   | Status       | Nota                                                    |
| -------------------------------------- | ------------ | ------------------------------------------------------- |
| Dark mode                              | Fora da v1   | Arquitetura semantic já permite; usar DTCG Resolver     |
| Paleta de dataviz (> 5 séries)         | Pendente     | `chart-1..5` são provisórios                            |
| Layout de impressão (receita, ordem de serviço, atestado) | Pendente | Requisitos CBO e legislação de optometria a levantar |
| Integração com autorrefrator e lensômetro | Pendente  | Formato de importação a definir                         |
| Prisma e base na RefractionGrid        | Pendente     | Fora da grade inicial                                   |
| AV com pinhole e baixa visão (CD, MM, PL) | Pendente  | Fora do `VisualAcuity` inicial                          |
| Status da ordem de serviço após emissão | Pendente    | Ex.: enviada à ótica; depende da integração futura      |
| Venda de óculos e operação de ótica    | Fora do escopo | Ferramenta separada                                 |
| Bloqueio de classes arbitrárias        | Feito        | ESLint (`npm run lint`); regras provadas em `tests/lint` |
| Iconografia                            | Decidido     | Lucide, stroke 1.5                                      |
| Componentes core                       | Feito        | `components/ui`, `components/clinical`, `components/erp` (ver `.claude/CLAUDE.md`) |
| Padrão de formulário                   | Pendente     | Campo com rótulo, ajuda e erro; validação (biblioteca a decidir) e envio; inclui `Textarea` |
| Máscara de telefone                    | Pendente     | §9 exige; só existe `maskCPF`                            |
| Cabeçalhos de segurança                | Feito        | CSP com nonce em `proxy.ts`; demais cabeçalhos em `lib/security-headers.ts` |
| Relatório de violações de CSP (`report-to`) | Pendente | Precisa de endpoint (API ou serviço); detecta injeção e quebra após upgrade de biblioteca |
| Busca global e atalhos (⌘K)            | Pendente     | `components/ui/command` existe; falta o padrão de uso    |
| Teclado de tablet para refração        | Pendente     | `inputMode="decimal"` no iOS não tem "−"                 |
| Desempenho de tabelas grandes          | Pendente     | DataTable re-renderiza tudo; reavaliar acima de centenas de linhas por página |

---

## 12. Decisões

| #  | Decisão                                    | Motivo                                                         |
| -- | ------------------------------------------ | -------------------------------------------------------------- |
| D1 | OKLCH como espaço de cor                   | Luminosidade perceptual previsível; suportado em DTCG 2025.10  |
| D2 | Atkinson Hyperlegible Next/Mono            | Distinção de caracteres = segurança na leitura de refração; tem `tnum`        |
| D3 | Paletas padrão do Tailwind removidas       | Impede o agente de "inventar" cor                              |
| D4 | `clinical-*` separado de status do sistema | Evita banalizar o vermelho do risco ao paciente                |
| D5 | Light-only na v1                           | Ambiente clínico iluminado; reduz superfície de QA             |
| D6 | Primary petróleo (h=225)                   | Sóbrio, distinto do azul-hospital saturado e do teal genérico  |
| D7 | Lucide, stroke 1.5                         | Padrão do shadcn; traço fino combina com o tom sóbrio          |
| D8 | Escopo só clínico (sem ótica)              | Venda de óculos fica em ferramenta separada                    |
| D9 | Cilindro canônico negativo; exibição configurável por clínica | Uma forma no banco evita ambiguidade; clínicas que usam positivo continuam atendidas. Pendente de validação com optometrista |
