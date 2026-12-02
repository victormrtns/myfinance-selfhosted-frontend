# Field

Rótulo + controle + dica ou erro, com `id`, `aria-describedby` e `aria-invalid` ligados automaticamente.

Fonte: `src/components/ui/Field.tsx` (`Field`, `Input`, `Textarea`, `AmountInput`) e `.field-control` / `.field-label` em `src/index.css`. Prévia estática.

## O que o consumidor fornece
- `Field`: `label`, `hint`, `error` (substitui a dica e liga `aria-invalid`), `required` (asterisco `negative`), `children` = um único controle.
- `Input`: props de `<input>` + `icon` (Lucide à esquerda, 18px, `content-tertiary`) e `suffix` (unidade ou moeda à direita: "R$", "kg", "€").
- `AmountInput`: `currencySymbol`; valor grande em `amount-hero` (Space Grotesk 48px, bold, tabular) num bloco `bg-sunken` `radius-xl`.

## Visual
- Altura 44px, `radius-lg`, borda 1px `border`, fundo `bg-elevated`, texto `control` (15px).
- Placeholder `content-tertiary`. Hover: borda `content-tertiary` a 60%.
- Foco: borda `brand` + halo `ring-focus` (4px de `brand` a 15%).
- Erro: borda `negative`, mensagem `body` em `negative` com `role="alert"`.
- Desabilitado: `bg-sunken` + `content-tertiary`.

## Regras
- Rótulo curto, substantivo, sem dois-pontos. Dica explica formato, não repete o rótulo.
- Erro diz o que fazer: "Informe um peso maior que zero."
- Dinheiro: `inputMode="decimal"`, vírgula decimal, sufixo da moeda.
