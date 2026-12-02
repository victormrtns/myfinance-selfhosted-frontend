# Select

Combobox do app (botão + popover com listbox) no lugar do `<select>` nativo: mesma aparência em todo lugar, busca e ícones.

Fonte: `src/components/ui/Select.tsx` (Radix Popover). Também existe `MultiSelect.tsx`, com a mesma casca e várias seleções. Prévia estática.

## O que o consumidor fornece
`value`, `onChange`, `options` (`{ value, label, icon?, color? }` — `color` pinta ícone ou bolinha com a cor da categoria/conta), `placeholder` (padrão "Selecionar"), `searchable` (ligado sozinho com mais de 6 opções), `size` (`sm` 36 · `md` 44), `leading`.

## Visual
- Gatilho igual ao Field: 44px, `radius-lg`, borda `border`, chevron `content-tertiary` que gira 180° aberto. Aberto/foco: borda `brand` + `ring-focus`.
- Popover: `bg-elevated`, `radius-xl`, `shadow-floating` + anel `separator`, padding 6px, até 360px de altura.
- Opção: 40px, `radius-lg`, ativa em `bg-sunken`, selecionada com check `brand`.

## Regras
- Use para escolher 1 de muitos (conta, categoria, cartão). Para 2–4 opções visíveis, use SegmentedControl.
- A cor da categoria é decorativa: o nome sempre aparece em texto.
