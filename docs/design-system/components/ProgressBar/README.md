# ProgressBar

Barra de progresso de meta, 8px, pílula: trilha `bg-sunken`, preenchimento `brand-fill`; no card escuro do Bitcoin, trilha branca a 15% e preenchimento `gold`.

Fonte: `Bar` dentro de `src/features/goals/GoalCard.tsx`. Prévia estática.

## O que o consumidor fornece
A meta (`progressPct`, `title`). Sem dado ainda (`current === null`) a barra fica vazia, não cheia.

## Regras
- Sempre `role="progressbar"` com `aria-valuenow/min/max` e `aria-label` "Progresso de <meta>".
- A barra nunca anda sozinha: tem número ao lado ("R$ 35.000 de R$ 70.000") e uma linha de status — `positive` "No ritmo" ou `warning` "Atrasado", com o texto do ritmo.
- Limite 0–100%; passou da meta, fica cheia.
