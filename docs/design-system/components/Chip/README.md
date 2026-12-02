# Chip

`Badge` é um rótulo de status de uma ou duas palavras; `Chip` é a pílula selecionável de filtro/categoria.

Fonte: `src/components/ui/Chip.tsx` (`Badge`, `Chip`, tipo `Tone`); chips de dia da dieta em `src/features/diet/DietPage.tsx` e `StreakCalendar.tsx` (`IN`, `OUT`, `IN_PROGRESS`, `NO_TARGET`). Prévia estática.

## Badge
`tone`: `neutral` (`bg-sunken`/`content-secondary`), `brand` (`brand-soft`/`brand-on-soft`), `positive` (`positive-soft`/`positive`), `negative` (`negative-soft`/`negative-on-soft`), `warning` (tint 10%/`warning`), `info` (tint 10%/`info`). `icon` opcional (12px). Pílula, 12px 600, altura de linha 20px.

Status da dieta: `IN` → positive ("Na dieta"), `OUT` → negative ("Fora da dieta"), `IN_PROGRESS` → `gold` a 20% com texto `content`, `NO_TARGET` → neutral, `FUTURE` → escondido.

## Chip
`selected` (preenchido `brand-fill` + branco; ocioso `brand-soft` + `brand-on-soft`), `icon`, `color` (tinta de categoria: fundo a 12% e texto na cor, ou cor cheia + branco quando selecionado). Altura 32px.

## Regras
- Status sempre em palavra, nunca só cor (IN/OUT verde/vermelho diferem só no matiz).
- `info` fica fora da prévia: no claro dá 3,17:1 (reprova). Ver README.
- `Chip` com `color` de categoria não garante contraste do texto: ver README, D-02.
