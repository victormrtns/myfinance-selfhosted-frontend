# Button

Botão de ação com cinco variantes e três tamanhos; **primary** (vermelho) no máximo uma vez por tela, para a ação que a tela existe para fazer.

Fonte: `src/components/ui/Button.tsx` (`Button`, `buttonClasses`). Prévia estática feita à mão a partir das classes Tailwind.

## Quando usar
- `primary` — salvar, criar, confirmar. Fundo `brand-fill`, texto branco (7,8:1 claro, 5,7:1 escuro), `shadow-sm`, hover `brand-fill-hover`.
- `secondary` — ação de apoio dentro de um card ("Registrar progresso", "Tentar de novo"). `brand-soft` + `brand-on-soft`.
- `tertiary` — cancelar ao lado de um primary. `bg-elevated` com borda `border`.
- `ghost` — ação discreta em barra/cabeçalho. Texto `content-secondary`, hover `bg-sunken`.
- `destructive` — excluir, sempre dentro de um ConfirmDialog. `negative-fill` + branco (4,88:1).

## O que o consumidor fornece
`variant` (`primary`), `size` (`sm` 36px · `md` 44px · `lg` 48px), `icon` / `trailingIcon` (componente Lucide), `fullWidth`, `isLoading` (troca o ícone por spinner, desabilita e põe `aria-busy`), `children` (rótulo). `type` padrão é `button`.

## Regras
- Rótulo com verbo, em pt-BR, sem ponto final: "Salvar meta", "Registrar progresso".
- Altura mínima 44px em toque (md). `sm` só em barras densas.
- Cantos `radius-lg` (sm/md) e `radius-xl` (lg). Fonte Inter 600, 15px (md).
- Desabilitado: `bg-sunken` + `content-tertiary`, sem sombra.
- Toque: escala 0,97 por 150ms; nada com `prefers-reduced-motion`.
- Link com cara de botão: use `buttonClasses()` num `<a>`, não um `<button>` com navegação.
