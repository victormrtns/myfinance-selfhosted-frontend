# Skeleton

Bloco pulsante em `bg-sunken` que ocupa o lugar do conteúdo enquanto a query carrega.

Fonte: `src/components/ui/States.tsx` (`Skeleton`, `SkeletonRow`). Prévia estática.

## O que o consumidor fornece
`Skeleton`: só `className` (tamanho e raio; padrão `radius-lg`). `SkeletonRow`: linha pronta no formato do `ListRow` (ícone 40px, duas linhas, valor).

## Regras
- Mesmo tamanho do conteúdo final, para não pular layout (ex.: `h-48` no card do Bitcoin).
- `aria-hidden`; pulso desliga com movimento reduzido.
- Carregamento de mais de uma área: um skeleton por card, não um spinner de página.
