# Argos

Frontend do ERP de gestão de clínicas de optometria.

## Stack

Next.js (App Router), Tailwind CSS v4, shadcn/ui e TypeScript.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Design system

- `tokens/tokens.json` é a fonte de verdade dos tokens (DTCG).
- `npm run tokens` valida os tokens e gera `app/tokens.css`.
- `npm run tokens:check` só valida. O build executa esta verificação.
- `.claude/DESIGN.md` documenta a identidade visual e as regras de uso.
