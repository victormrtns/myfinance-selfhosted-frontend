# ConfirmDialog

Substituto, com Promise, de `window.confirm` / `window.prompt`, desenhado com o Modal `sm`.

Fonte: `src/components/ui/Dialogs.tsx` (`DialogProvider`, `useConfirm`, `usePrompt`). Prévia estática.

## O que o consumidor fornece
Monte `DialogProvider` uma vez. `await confirm({ title, message?, confirmLabel?, cancelLabel?, tone? })` → `boolean`; `tone: 'danger'` troca o botão por `destructive`. `await prompt({ title, label?, defaultValue?, inputProps? })` → `string | null` (PIN: `inputProps={{ type: 'password', inputMode: 'numeric' }}`).

## Regras
- Título em pergunta com o verbo: "Excluir movimentação?". Mensagem diz a consequência concreta.
- Botões de largura total: "Cancelar" (`tertiary`) e o verbo ("Excluir", padrão "Confirmar").
- Toda exclusão passa por aqui com `tone: 'danger'`.
