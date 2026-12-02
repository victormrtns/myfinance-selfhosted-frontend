# BottomNav

Barra inferior fixa do celular com 6 posições (5 destinos + "Mais"); no desktop vira a sidebar de 224px.

Fonte: `src/layout/AppLayout.tsx` (`NAV`, `tab()`, `link()`). Prévia estática.

## Estrutura
- Celular: `Metas` · `Extrato` · `Reservas` · `Dieta` · `Corpo` · `Mais`. "Mais" abre um painel flutuante (`bg-elevated`, borda `border`, `radius-2xl`) com Treinos, Medalhas, Board, Relatórios, Ajustes.
- Cada aba: altura mínima 56px, ícone Lucide 20px em cima, rótulo `nav` (11px). Ativa `brand`; inativa `content-tertiary`.
- Barra: `bg-elevated`, borda superior `border`, respeita `safe-area-inset-bottom`. O conteúdo tem `pb-28` para não ficar embaixo dela.
- Desktop (≥768px): sidebar com logo + nome + olho de privacidade; links `label` (14px 500), `radius-xl`, ativo em `brand-soft`/`brand-on-soft`.

## Regras
- Rótulo curto de uma palavra; `short` existe para isso ("Movimentações" → "Extrato").
- Não passe de 6 posições; o resto vai para "Mais".
