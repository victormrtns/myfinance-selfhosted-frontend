# Card

Contêiner elevado padrão (`bg-elevated`, `radius-xl`, `shadow-card`); é a unidade de tudo no app.

Fonte: `src/components/ui/Card.tsx` (`Card`, `BrandCard`, `SectionHeader`) e `.surface-card` em `src/index.css`. Prévia estática.

## O que o consumidor fornece
- `Card`: `padding` (`none` · `sm` 12px · `md` 16px→20px a partir de 640px · `lg` 20px→24px), `interactive` (sobe 2px e ganha `shadow-floating` no hover; use quando o card inteiro é link), `children`.
- `BrandCard`: gradiente `brand-fill` → `brand-strong`, texto branco, `radius-2xl`, `shadow-floating`. Um por tela, para o herói (contagem regressiva).
- `SectionHeader`: `title` (`title`, Space Grotesk 18px 600), `action` ("Ver tudo", texto `brand` 600) e `trailing`.

## Regras
- Escuro: sem sombra; anel 1px de `border` a 60%.
- Não aninhe Card dentro de Card. Dentro de um card, separe com `separator` ou espaço.
- Sem borda colorida à esquerda, sem gradiente fora do BrandCard.
- Card escuro do Bitcoin (`gray-900` + branco) é exceção documentada; ver README sobre o tema dele.
