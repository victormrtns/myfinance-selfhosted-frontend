import { useState, type FormEvent } from 'react';
import { Wallet } from 'lucide-react';
import { Button, Card, EmptyState, Field, Input, SectionHeader } from '../../components/ui';
import type { AccountDto } from '../../api/types';
import { formatBRL, parseDecimalInput } from '../../lib/money';
import { apiMessage, useCreateAccount, useUpdateAccount } from './api';

function NewAccount({ onDone }: { onDone(): void }) {
  const create = useCreateAccount();
  const [name, setName] = useState('');
  const [initial, setInitial] = useState('');
  const n = initial.trim() ? parseDecimalInput(initial) : 0;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || Number.isNaN(n)) return;
    create.mutate({ name: name.trim(), initialBalance: n.toFixed(2) }, { onSuccess: onDone });
  };
  return (
    <form className="space-y-3" onSubmit={submit}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Nome"><Input value={name} maxLength={60} placeholder="Ex.: Nubank" onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Saldo inicial (R$)" error={Number.isNaN(n) ? 'Valor inválido' : undefined}>
          <Input inputMode="decimal" placeholder="0,00" value={initial} onChange={(e) => setInitial(e.target.value)} />
        </Field>
      </div>
      {create.error && <p role="alert" className="text-sm text-negative">{apiMessage(create.error, 'Não deu para criar. Tente de novo.')}</p>}
      <Button type="submit" fullWidth isLoading={create.isPending} disabled={!name.trim() || Number.isNaN(n)}>Criar conta</Button>
    </form>
  );
}

export function AccountsSection({ accounts }: { accounts: AccountDto[] }) {
  const update = useUpdateAccount();
  const [adding, setAdding] = useState(false);
  const active = accounts.filter((a) => !a.archived);
  const archived = accounts.filter((a) => a.archived);
  const showForm = adding || active.length === 0;

  return (
    <Card className="space-y-3">
      <SectionHeader title="Contas" trailing={!showForm && <Button size="sm" variant="secondary" className="min-h-[44px]" onClick={() => setAdding(true)}>Nova conta</Button>} />
      {active.length === 0 && (
        <EmptyState icon={Wallet} title="Crie sua primeira conta" description="Lançamentos saem de uma conta: corrente, carteira, cartão…" />
      )}
      <ul className="divide-y divide-line">
        {[...active, ...archived].map((a) => (
          <li key={a.id} className={`flex min-h-[44px] items-center gap-3 py-2 text-sm ${a.archived ? 'opacity-60' : ''}`}>
            <span className="min-w-0 flex-1 truncate font-medium">{a.name}{a.archived && ' (arquivada)'}</span>
            <span className={`font-semibold tabular-nums ${Number(a.balance) < 0 ? 'text-negative' : ''}`}>{formatBRL(a.balance)}</span>
            <Button size="sm" variant="ghost" className="min-h-[44px]" isLoading={update.isPending && update.variables?.id === a.id}
              onClick={() => update.mutate({ id: a.id, archived: !a.archived })}>
              {a.archived ? 'Reativar' : 'Arquivar'}
            </Button>
          </li>
        ))}
      </ul>
      {showForm && <NewAccount onDone={() => setAdding(false)} />}
    </Card>
  );
}
