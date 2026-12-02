# IconButton

Botão quadrado só com ícone; o rótulo acessível é obrigatório e vira também o `title`.

Fonte: `src/components/ui/Button.tsx` (`IconButton`). Prévia estática.

## O que o consumidor fornece
`icon` (Lucide), `label` (obrigatório: vira `aria-label` e `title`), `variant` (padrão `ghost`; `destructive` não existe aqui), `size` (`sm` 36 · `md` 44 · `lg` 48, quadrado).

## Regras
- Use para ações repetidas e óbvias pelo ícone: olho de privacidade, navegar dia anterior/seguinte, fechar.
- Estado alternável (o olho): passe `aria-pressed`. Na prévia o pressionado fica em `brand`.
- Ícone 18px no md, traço 2. Não use emoji no lugar de ícone.
