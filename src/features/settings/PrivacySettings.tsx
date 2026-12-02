import { useEffect, useState } from 'react';
import { Button, Card, SectionHeader, SegmentedControl, Skeleton, Switch, useConfirm, usePrompt } from '../../components/ui';
import { useToastContext } from '../../context/ToastContext';
import {
  PIN_RE, hasPlatformAuthenticator, isProtected, pinInput, registerDevice, removeCredential, savePin, savePrivacy,
  usePrivacy, usePrivacyMutation, useUnlock, type PrivacyCredential,
} from '../privacy/api';

const MINUTES = ['1', '5', '15'].map((value) => ({ value, label: `${value} min` }));
const day = (iso: string) => new Date(iso).toLocaleDateString('pt-BR');
const guessDevice = () => {
  const ua = navigator.userAgent;
  return /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'PC Windows' : /Mac/.test(ua) ? 'Mac' : 'Este aparelho';
};

export function PrivacySettings() {
  const { data: p } = usePrivacy();
  const toast = useToastContext();
  const confirm = useConfirm();
  const prompt = usePrompt();
  const unlock = useUnlock();
  const [biometrics, setBiometrics] = useState(false);
  useEffect(() => { void hasPlatformAuthenticator().then(setBiometrics); }, []);

  const onError = (e: Error) => toast.error(e.message);
  const save = usePrivacyMutation(savePrivacy);
  const pin = usePrivacyMutation(savePin);
  const register = usePrivacyMutation(registerDevice);
  const remove = usePrivacyMutation(removeCredential);

  if (!p) return <Card className="space-y-3"><SectionHeader title="Privacidade" /><Skeleton className="h-24 w-full" /></Card>;

  // Changing the lock asks for the current one first (no-op while nothing is registered).
  const addDevice = async () => {
    if (!(await unlock())) return;
    const name = await prompt({ title: 'Nome do aparelho', message: 'Para reconhecer na lista depois.', defaultValue: guessDevice(), confirmLabel: 'Continuar', inputProps: { maxLength: 60 } });
    if (!name?.trim()) return;
    register.mutate(name.trim(), {
      onSuccess: () => toast.success('Aparelho cadastrado'),
      onError: (e) => toast.error(e.name === 'NotAllowedError' ? 'Cadastro cancelado.' : e.name === 'InvalidStateError' ? 'Este aparelho já está cadastrado.' : e.message),
    });
  };
  const removeDevice = async (c: PrivacyCredential) => {
    if (!(await confirm({ title: 'Remover aparelho?', message: `${c.deviceName} deixa de liberar os valores com biometria.`, confirmLabel: 'Remover', tone: 'danger' }))) return;
    if (await unlock()) remove.mutate(c.id, { onError });
  };
  const changePin = async () => {
    if (!(await unlock())) return;
    const first = await prompt({ title: p.hasPin ? 'Novo PIN' : 'Definir PIN', message: 'De 4 a 8 dígitos.', label: 'PIN', confirmLabel: 'Continuar', inputProps: pinInput });
    if (first === null) return;
    if (!PIN_RE.test(first)) return toast.error('O PIN tem de 4 a 8 dígitos.');
    const again = await prompt({ title: 'Repita o PIN', label: 'PIN', confirmLabel: 'Salvar', inputProps: pinInput });
    if (again === null) return;
    if (again !== first) return toast.error('Os dois PINs não são iguais.');
    pin.mutate(first, { onSuccess: () => toast.success('PIN salvo'), onError });
  };
  const removePin = async () => {
    if (!(await confirm({ title: 'Remover PIN?', message: p.credentials.length ? 'Aparelhos sem biometria cadastrada não vão conseguir mostrar os valores.' : 'Sem PIN nem biometria, o olho mostra os valores com um toque.', confirmLabel: 'Remover', tone: 'danger' }))) return;
    if (await unlock()) pin.mutate(null, { onError });
  };

  return (
    <Card className="space-y-4">
      <SectionHeader title="Privacidade" className="mb-0" />
      <p className="text-sm text-content-secondary">O olho no topo esconde os valores em R$, € e sats para usar o app em público. Para mostrar de novo, o app pede biometria ou PIN.</p>
      {!isProtected(p) && (
        <p role="note" className="rounded-xl border border-gold/40 bg-surface-sunken p-3 text-sm">
          Sem biometria nem PIN, qualquer toque no olho mostra os valores. Cadastre um dos dois abaixo.
        </p>
      )}

      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">Ocultar ao abrir o app</span>
        <Switch label="Ocultar ao abrir o app" checked={p.hideOnOpen} disabled={save.isPending} onChange={(hideOnOpen) => save.mutate({ hideOnOpen }, { onError })} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">Ocultar de novo depois de</span>
        <SegmentedControl label="Tempo até ocultar de novo" size="sm" options={MINUTES} value={String(p.autoHideMinutes)} disabled={save.isPending}
          onChange={(v) => save.mutate({ autoHideMinutes: Number(v) }, { onError })} />
      </div>

      <div className="space-y-2 border-t border-line pt-4">
        <h3 className="text-sm font-semibold">Biometria</h3>
        {p.credentials.length > 0 && (
          <ul className="divide-y divide-line">
            {p.credentials.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{c.deviceName}</span>
                  <span className="block text-xs text-content-tertiary">{c.lastUsedAt ? `usado em ${day(c.lastUsedAt)}` : `cadastrado em ${day(c.createdAt)}`}</span>
                </span>
                <Button size="sm" variant="ghost" onClick={() => removeDevice(c)} disabled={remove.isPending}>Remover</Button>
              </li>
            ))}
          </ul>
        )}
        {biometrics
          ? <Button variant="secondary" onClick={addDevice} isLoading={register.isPending}>Cadastrar este aparelho</Button>
          : <p className="text-sm text-content-tertiary">Este aparelho ou navegador não tem Face ID, Touch ID ou Windows Hello disponível. Use o PIN.</p>}
      </div>

      <div className="space-y-2 border-t border-line pt-4">
        <h3 className="text-sm font-semibold">PIN</h3>
        <p className="text-sm text-content-secondary">
          {p.hasPin ? 'PIN definido. Vale em qualquer aparelho, inclusive os sem biometria.' : 'Para aparelhos sem biometria. Depois de 5 erros, fica bloqueado por 15 minutos.'}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={changePin} isLoading={pin.isPending}>{p.hasPin ? 'Alterar PIN' : 'Definir PIN'}</Button>
          {p.hasPin && <Button variant="ghost" onClick={removePin} disabled={pin.isPending}>Remover PIN</Button>}
        </div>
      </div>
    </Card>
  );
}
