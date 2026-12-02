import { createContext, InputHTMLAttributes, ReactNode, useCallback, useContext, useRef, useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Input } from './Field';

interface ConfirmOptions {
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'default';
}
interface PromptOptions extends Omit<ConfirmOptions, 'tone'> {
  defaultValue?: string;
  label?: string;
  /** e.g. `{ type: 'password', inputMode: 'numeric' }` for a PIN. */
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
}

type Pending =
  | { kind: 'confirm'; opts: ConfirmOptions; resolve: (v: boolean) => void }
  | { kind: 'prompt'; opts: PromptOptions; resolve: (v: string | null) => void };

interface DialogApi {
  confirm: (o: ConfirmOptions) => Promise<boolean>;
  prompt: (o: PromptOptions) => Promise<string | null>;
}
const DialogContext = createContext<DialogApi | null>(null);

/** Promise-based replacements for window.confirm / window.prompt, rendered with the app Modal. Mount once. */
export function DialogProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const [text, setText] = useState('');
  const pendingRef = useRef<Pending | null>(null);
  pendingRef.current = pending;

  const confirm = useCallback((opts: ConfirmOptions) => new Promise<boolean>((resolve) => setPending({ kind: 'confirm', opts, resolve })), []);
  const prompt = useCallback((opts: PromptOptions) => new Promise<string | null>((resolve) => {
    setText(opts.defaultValue ?? '');
    setPending({ kind: 'prompt', opts, resolve });
  }), []);
  const api = useRef<DialogApi>({ confirm, prompt }).current;

  const close = (ok: boolean) => {
    const p = pendingRef.current;
    if (!p) return;
    if (p.kind === 'confirm') p.resolve(ok);
    else p.resolve(ok ? text : null);
    setPending(null);
  };

  const danger = pending?.kind === 'confirm' && pending.opts.tone === 'danger';
  return (
    <DialogContext.Provider value={api}>
      {children}
      <Modal
        isOpen={!!pending}
        onClose={() => close(false)}
        title={pending?.opts.title ?? ''}
        description={pending?.opts.message}
        size="sm"
        footer={
          <>
            <Button variant="tertiary" onClick={() => close(false)} fullWidth>{pending?.opts.cancelLabel ?? 'Cancelar'}</Button>
            <Button
              variant={danger ? 'destructive' : 'primary'}
              onClick={() => close(true)}
              fullWidth
              disabled={pending?.kind === 'prompt' && !text.trim()}
            >
              {pending?.opts.confirmLabel ?? 'Confirmar'}
            </Button>
          </>
        }
      >
        {pending?.kind === 'prompt' && (
          <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) close(true); }}>
            <Input aria-label={pending.opts.label ?? pending.opts.title} value={text} onChange={(e) => setText(e.target.value)} {...pending.opts.inputProps} />
          </form>
        )}
      </Modal>
    </DialogContext.Provider>
  );
}

const useDialogs = () => {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error('DialogProvider missing');
  return ctx;
};
export const useConfirm = () => useDialogs().confirm;
export const usePrompt = () => useDialogs().prompt;
