# Chart

Guia para gráficos (Recharts): barras mensais simples, cores de token, grade discreta e legenda em texto embaixo.

Fonte: `src/features/contributions/ContributionsChart.tsx`, `src/features/reports/ReportsChart.tsx`, `src/features/body/WeightChart.tsx`. Prévia estática em SVG.

## Receita
- `<figure>` com `aria-label` que resume os números; legenda num `<figcaption>` em `caption` `content-tertiary`.
- Altura 224px (`h-56`), `ResponsiveContainer`, margem `{ left: -8, right: 8, top: 8 }`.
- Grade: só horizontal, tracejada `3 3`, `border`. Eixos 11px; Y compacto (`formatCompact`, 44px de largura); X com mês curto pt-BR sem ponto ("dez").
- Barras: topo arredondado `radius-default` (`[4,4,0,0]`), `isAnimationActive={false}`.
- Tooltip: `bg-elevated`, borda `border`, `radius-md`, 12px, valor 600 tabular.

## Cores por significado
| Série | Token |
|---|---|
| Aporte que bateu o mínimo | `brand` |
| Aporte abaixo do mínimo | `content-tertiary` a 50% |
| Linha de mínimo / meta | `gold`, 2px |
| Média | `content-secondary`, tracejado `6 4` |
| Receitas / Despesas | `positive` / `negative` |

## Regras
- No máximo 2 séries por gráfico. Receitas × despesas diferem só no matiz: a legenda e o tooltip escrevem "Receitas"/"Despesas".
- Modo privado: o gráfico remonta (`key={hidden}`) e os valores passam por `mask()`.
- Gap: os tooltips usam a classe `border-border`, que não existe no Tailwind deste projeto. Ver README, D-02.
