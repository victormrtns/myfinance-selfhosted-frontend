# Testes no navegador (QA-01)

```bash
npm run e2e
```

Precisa do Postgres do Docker (`recta-postgres`) de pé e do backend em `../myfinance-selfhosted-backend` com `npm install` feito.

O comando sobe sozinho:

- **API** em `http://localhost:3210` (`npm run e2e:server` no backend): cria o banco `recta_e2e` no mesmo servidor do `DATABASE_URL` do `.env`, roda `prisma migrate deploy`, **apaga todas as tabelas desse banco** e semeia a TACO. Login falso: `E2E_FAKE_AUTH=1` faz `Bearer e2e` valer como o e-mail liberado. Com `NODE_ENV=production` a API se recusa a subir.
- **App** em `http://localhost:5174` com `VITE_E2E=1` (pula o Firebase, usuário falso já logado). Um `npm run build` normal não leva nada disso.

O que roda (Chromium):

- `flows.e2e.ts` (390x844): despesa, compra no cartão em 3x, transferência entre contas, treino de hoje, modo privacidade sem nenhum dígito em valores no Painel e em Movimentações.
- `routes.e2e.ts`: todas as telas em 390x844 (`mobile`) e 1280x800 (`desktop`): sem erro no console, sem exceção, sem rolagem horizontal no celular.

Screenshots de página inteira: `e2e/screenshots/<mobile|desktop>-<tela>.png` (fora do git). Traces de falhas: `test-results/`.

Uma tela só: `npx playwright test -g dieta --project=mobile`.
