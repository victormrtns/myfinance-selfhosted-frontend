# Modal

A única casca de modal do app: bottom sheet no celular (cantos `radius-sheet` em cima, alça), card centralizado a partir de 640px.

Fonte: `src/components/ui/Modal.tsx`. Prévia estática do sheet.

## O que o consumidor fornece
`isOpen`, `onClose`, `title`, `description`, `icon` + `iconTone` (`brand` · `negative` · `warning` · `positive` · `info`), `footer` (ações), `size` (`sm` 384 · `md` 448 · `lg` 512 · `xl` 672 no desktop), `dismissible` (desligue enquanto salva), `children`.

## Comportamento (já no código)
Focus trap, Esc fecha (só o modal do topo), trava o scroll do body, devolve o foco, foca o primeiro campo. Fundo preto a 40% com blur 2px. Entrada: sheet sobe em 320ms; card escala em 220ms; nada com movimento reduzido.

## Visual
`bg-elevated`, `shadow-floating`, título `title`, descrição `body` em `content-secondary`, botão fechar 36px redondo em `bg-sunken`. Rodapé com borda `separator`; no celular os botões empilham (primário embaixo, perto do polegar).

## Regras
- Um objetivo por modal. Formulário longo: página, não modal.
- Rodapé: `tertiary` "Cancelar" + `primary` (ou `destructive`).
