# ErrorState

`EmptyState` (nada ainda, com uma ação) e `ErrorState` (falhou, com tentar de novo): ícone tingido, título, mensagem e um botão.

Fonte: `src/components/ui/States.tsx` (`EmptyState`, `ErrorState`). Prévia estática.

## O que o consumidor fornece
- `EmptyState`: `icon` (Lucide, no quadrado 64px `brand-soft`/`brand-on-soft`, `radius-2xl`), `title` (`heading`, 20px), `description` (15px `content-secondary`), `action` `{ label, onClick, icon? }` → botão primary.
- `ErrorState`: `title` (`title`, 18px), `description` (14px), `retryLabel` + `onRetry` → botão secondary sm com ícone de recarregar. Ícone 56px `negative-soft`/`negative-on-soft`. Tem `role="alert"`.

## Regras
- Vazio convida: diga o próximo passo ("Registre o primeiro gasto de dezembro"), sem culpa.
- Erro sem jargão técnico, com ação de tentar de novo.
- Padding vertical `space-12`, centralizado, texto até 384px.
