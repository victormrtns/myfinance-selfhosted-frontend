# MaiLaife

App pessoal (um usuário) de metas de 2027, rumo à Espanha: reserva em reais e euros, bitcoin, finanças, treinos, dieta e corpo, com medalhas. PWA instalável no iPhone e no PC.

Produção: https://mailaife.vercel.app · API: [myfinance-selfhosted-backend](https://github.com/victormrtns/myfinance-selfhosted-backend)

## O que tem

- **Painel**: metas no ritmo, anéis do dia, contagem até a Espanha
- **Reservas**: reserva Espanha em BRL e EUR, compra de euro, aportes com mínimo mensal, portfólio BTC + euro
- **Finanças**: contas, transferências, cartão com fatura e parcelas, recorrências, orçamento gamificado
- **Relatórios**: fechamento do mês, metas de 2027 (real × ideal e projeção), dieta ao longo do tempo, finanças
- **Saúde**: treinos (jiu e academia) com aba Progresso (treino × peso × dieta), dieta com streak, corpo
- **Medalhas**: 89, com recorrentes e surpresas
- **Modo privacidade**: o olho esconde todo valor em R$, € e sats; revelar pede Face ID / Windows Hello ou PIN

## Stack

React 18 + TypeScript + Vite, Tailwind, TanStack Query, recharts, Firebase Auth (Google), `@simplewebauthn/browser`. Testes com Vitest e Playwright.

## Como rodar

```bash
npm install
cp .env.example .env.local    # VITE_FIREBASE_* e VITE_API_BASE_URL
npm run dev                   # http://localhost:5173
```

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm test` | testes unitários (inclui o teste que impede formatador de dinheiro fora de `src/lib/money.ts`) |
| `npm run build` | build de produção |
| `npm run e2e` | Playwright: sobe API e app locais com login falso, abre todas as telas em 390 e 1280 px e roda os fluxos principais. Detalhes em `e2e/README.md` |

Deploy: `npx vercel deploy --prod` (as variáveis `VITE_*` ficam na Vercel).

## Design

Identidade **Sol Nascente** (vermelho `#A50F25`, ouro `#F2B705`, Space Grotesk + Inter). Guia, tokens, componentes e decisões em [`docs/design-system/`](docs/design-system/); comece por [`DECISIONS.md`](docs/design-system/DECISIONS.md). Os tokens vivem em `src/index.css` e `tailwind.config.js`.

## Estrutura

- `src/features/*`: uma pasta por área (telas, hooks de API, lógica)
- `src/components/ui`: componentes base
- `src/lib`: formatadores (`money.ts`), privacidade, datas
- `public/`: logo, ícones PWA, `sw.js` (o cache muda a cada build)
