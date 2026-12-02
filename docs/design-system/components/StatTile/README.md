# StatTile

Bloco de número: rótulo pequeno em cima, valor grande com `tabular-nums` e, quando há, a variação com sinal explícito colorida.

Fonte: `src/features/transactions/Summary.tsx` (tiles do Resumo do mês), `src/features/portfolio/PortfolioCard.tsx` e `formatSignedBRL` em `src/lib/money.ts`. Prévia estática.

## Anatomia
- Tile: `bg-elevated`, `radius-2xl`, padding 12px, `shadow-sm` + anel `separator`. Grade de 2 colunas, gap 12px.
- Rótulo: 12px 600 `content-secondary`.
- Valor: `stat` (18px bold, tabular, uma linha com reticências). Valor principal de card: `display` (Space Grotesk 30px bold).
- Variação: `+R$ 300,00` / `−R$ 12,50` / `R$ 0,00` — sinal de menos tipográfico (−, U+2212), nunca hífen; percentual entre parênteses.

## Cores
- Receitas e ganho: `positive`. Despesas, perda e sobra negativa: `negative`. Zero: sem cor.
- Guardado: o código pinta o valor com `gold`, que reprova no claro (1,8:1). A prévia já mostra a recomendação: valor em `content` e um marcador `gold`. Ver README, D-02.

## Regras
- O sinal e a palavra carregam o sentido; a cor só reforça (verde e vermelho diferem só no matiz).
- Todo valor passa por `mask()` e vira `••••` no modo privado.
