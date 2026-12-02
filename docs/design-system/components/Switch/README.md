# Switch

Interruptor estilo iOS (51×31) para ligar/desligar uma configuração com efeito imediato.

Fonte: `src/components/ui/Switch.tsx` (botão `role="switch"`) e `.switch-input` em `src/index.css` (mesma aparência num checkbox nativo, para `register()`). Prévia estática.

## O que o consumidor fornece
`checked`, `onChange(checked)`, `label` (obrigatório, vira `aria-label`), `disabled`.

## Visual
- Ligado: trilho `positive`. Desligado: `gray-300` (claro) / `gray-700` (escuro). Botão branco 27px com `shadow-md`, desliza 20px em 200ms.
- Desabilitado: opacidade 50%.

## Regras
- Só para efeito imediato. Se precisa de "Salvar", use checkbox ou Select.
- O texto ao lado diz o estado ligado: "Ocultar valores ao abrir".
- Gap conhecido: o trilho desligado tem 1,55:1 contra `bg-elevated` (abaixo de 3:1). Ver README, D-02.
