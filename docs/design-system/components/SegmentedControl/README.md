# SegmentedControl

Controle segmentado estilo iOS (abas/segmentos): trilha `bg-sunken`, pílula elevada no segmento escolhido.

Fonte: `src/components/ui/SegmentedControl.tsx`. Prévia estática.

## O que o consumidor fornece
`options` (`{ value, label }`), `value` (pode estar fora das opções: nada selecionado, ex. período personalizado), `onChange`, `label` (nome acessível do grupo, obrigatório), `size` (`sm` 28px 12px · `md` 36px 14px), `fullWidth`, `disabled`.

## Visual
Trilha `bg-sunken`, `radius-lg`, padding e gap 4px. Segmento `radius-md`, 600. Selecionado: `bg-elevated` (escuro: `gray-700`) + `content` + `shadow-sm`; os outros `content-secondary`.

## Regras
- 2 a 4 opções curtas que trocam a vista na hora (Semana/Mês/Ano, BRL/EUR). Mais que isso: Select.
- Teclado já resolvido: setas esquerda/direita, `role="radiogroup"`/`radio`.
