import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { Button, Field, Input, Modal, SegmentedControl, Select, useConfirm, DatePicker } from '../../components/ui';
import type { AccountDto, CategoryDto, RecurrenceFrequency, TransactionDto, TxKind } from '../../api/types';
import { todayLocal } from '../../lib/dates';
import { formatBRL, parseMoneyInput } from '../../lib/money';
import { formatDay } from '../body/format';
import { apiMessage, useCelebrate, useCreateRecurrence, useCreateTx, useDeleteTx, useUpdateTx } from './api';
import { buildTxBody, categoriesFor, monthTitle, splitInstallments, toRecurrenceBody, type TxForm } from './logic';
import { useCards } from '../cards/api';
import { invoiceMonthFor, toMoneyInput } from '../cards/logic';

const KINDS: { value: TxKind; label: string }[] = [
  { value: 'EXPENSE', label: 'Despesa' }, { value: 'INCOME', label: 'Receita' }, { value: 'RESERVE', label: 'Reserva' }, { value: 'TRANSFER', label: 'Transferir' },
];

const INSTALLMENTS = Array.from({ length: 24 }, (_, i) => i + 1);

/** `repeat`: open as a new recurrence (Recorrentes → Nova). */
type Props = { tx?: TransactionDto; accounts: AccountDto[]; categories: CategoryDto[]; reserveId?: string; repeat?: RecurrenceFrequency; onClose(): void };

export function TxModal({ tx, accounts, categories, reserveId, repeat, onClose }: Props) {
  const create = useCreateTx();
  const createRule = useCreateRecurrence();
  const update = useUpdateTx();
  const del = useDeleteTx();
  const celebrate = useCelebrate();
  const confirm = useConfirm();
  const usable = accounts.filter((a) => !a.archived || a.id === tx?.accountId || a.id === tx?.toAccountId);
  const cards = (useCards().data ?? []).filter((c) => !c.archived || c.id === tx?.cardId);
  const [f, setF] = useState<TxForm>(() => ({
    kind: tx && tx.kind !== 'CARD_PAYMENT' ? tx.kind : 'EXPENSE', reserveKind: tx?.reserveKind === 'WITHDRAW' ? 'WITHDRAW' : 'DEPOSIT', amount: tx ? toMoneyInput(tx.amount) : '',
    accountId: tx?.accountId ?? usable[0]?.id ?? '', categoryId: tx?.categoryId ?? '', date: tx?.date ?? todayLocal(), description: tx?.description ?? '',
    payWith: tx?.cardId ? 'CARD' : 'ACCOUNT', cardId: tx?.cardId ?? '',
    toAccountId: tx?.toAccountId ?? usable.find((a) => a.id !== (tx?.accountId ?? usable[0]?.id))?.id ?? '',
    installments: 1, repeat: repeat ?? 'NONE',
  }));
  const set = (patch: Partial<TxForm>) => setF((prev) => ({ ...prev, ...patch }));
  // Cards load after the modal opens: fall back to the first one instead of an empty pick.
  const form = { ...f, cardId: f.cardId || cards[0]?.id || '' };
  const built = buildTxBody(form, reserveId);
  const transfer = form.kind === 'TRANSFER';
  const onCard = (form.kind === 'INCOME' || form.kind === 'EXPENSE') && form.payWith === 'CARD';
  const card = onCard ? cards.find((c) => c.id === form.cardId) : undefined;
  const installment = !!tx?.installmentGroupId;
  const canSplit = !tx && onCard && form.kind === 'EXPENSE' && form.repeat === 'NONE';
  const canRepeat = !tx && (form.kind === 'INCOME' || form.kind === 'EXPENSE') && (form.installments ?? 1) === 1;
  const repeating = canRepeat && form.repeat !== 'NONE';
  const parts = canSplit && (form.installments ?? 1) > 1 && 'body' in built ? splitInstallments(built.body.amount, form.installments!) : null;
  const pending = create.isPending || createRule.isPending || update.isPending || del.isPending;
  const error = apiMessage(create.error ?? createRule.error ?? update.error ?? del.error, 'Não deu para salvar. Tente de novo.');
  const remove = async () => {
    if (!tx) return;
    const ok = await confirm(installment
      ? { title: `Apagar as parcelas futuras de ${tx.description}?`, message: 'Saem as parcelas das faturas ainda abertas. As de faturas já fechadas ficam.', confirmLabel: 'Apagar futuras', tone: 'danger' }
      : { title: tx.kind === 'TRANSFER' ? 'Apagar esta transferência?' : 'Apagar este lançamento?', confirmLabel: 'Apagar', tone: 'danger' });
    if (ok) del.mutate(tx.id, { onSuccess: onClose });
  };

  if (tx?.kind === 'RESERVE') {
    return (
      <Modal isOpen onClose={onClose} title="Movimento da reserva" dismissible={!pending}>
        <div className="space-y-4">
          <p className="text-sm">{tx.reserveKind === 'WITHDRAW' ? 'Retirada' : tx.reserveKind === 'FX_BUY' ? 'Compra de euro' : 'Depósito'} de <strong className="text-gold">{formatBRL(tx.amount)}</strong> · {tx.accountName} · {formatDay(tx.date)}</p>
          <p className="text-sm text-content-secondary">Movimentos da reserva não são editados: apague e lance de novo.</p>
          {error && <p role="alert" className="text-sm text-negative">{error}</p>}
          <Button variant="destructive" icon={Trash2} fullWidth isLoading={del.isPending} onClick={remove}>Apagar</Button>
        </div>
      </Modal>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!('body' in built)) return;
    if (tx?.kind === 'TRANSFER') {
      const { amount, accountId, toAccountId, date, description } = built.body;
      update.mutate({ id: tx.id, amount, accountId, toAccountId, date, description: description ?? 'Transferência' }, { onSuccess: onClose });
    } else if (tx) {
      const { kind, amount, accountId, cardId, date, description, categoryId } = built.body;
      update.mutate({ id: tx.id, kind, amount, accountId, cardId, date, description, categoryId }, { onSuccess: onClose });
    } else if (repeating) {
      createRule.mutate(toRecurrenceBody(built.body, form.repeat as RecurrenceFrequency), { onSuccess: onClose });
    } else {
      create.mutate({ ...built.body, ...(!canSplit && { installments: undefined }) }, { onSuccess: (res) => { celebrate(res); onClose(); } });
    }
  };
  const cats = categoriesFor(categories, f.kind);

  return (
    <Modal isOpen onClose={onClose} title={tx?.kind === 'TRANSFER' ? 'Editar transferência' : installment ? `Editar parcela ${tx!.installmentNumber}/${tx!.installmentCount}` : tx ? 'Editar lançamento' : repeat ? 'Nova recorrência' : 'Novo lançamento'} dismissible={!pending}>
      <form className="space-y-4" onSubmit={submit}>
        <SegmentedControl label="Tipo" fullWidth value={f.kind} onChange={(kind) => set({ kind, categoryId: '' })}
          options={tx?.kind === 'TRANSFER' ? KINDS.filter((k) => k.value === 'TRANSFER') : tx ? KINDS.filter((k) => k.value === 'INCOME' || k.value === 'EXPENSE') : KINDS} />
        {f.kind === 'RESERVE' && (
          <SegmentedControl label="Movimento" size="sm" fullWidth value={f.reserveKind} onChange={(reserveKind) => set({ reserveKind })}
            options={[{ value: 'DEPOSIT', label: 'Depósito' }, { value: 'WITHDRAW', label: 'Retirada' }]} />
        )}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Valor (R$)" error={f.amount && !parseMoneyInput(f.amount) ? 'Valor inválido' : undefined}>
            <Input inputMode="decimal" placeholder="0,00" value={f.amount} onChange={(e) => set({ amount: e.target.value })} />
          </Field>
          <Field label="Data"><DatePicker value={f.date} onChange={(date) => set({ date })} /></Field>
        </div>
        {(f.kind === 'INCOME' || f.kind === 'EXPENSE') && (cards.length > 0 || onCard) && (
          <SegmentedControl label={f.kind === 'INCOME' ? 'Receber em (estorno no cartão)' : 'Pagar com'} size="sm" fullWidth value={f.payWith ?? 'ACCOUNT'}
            onChange={(payWith) => set({ payWith })} options={[{ value: 'ACCOUNT', label: 'Conta' }, { value: 'CARD', label: 'Cartão' }]} />
        )}
        {onCard ? (
          <Field label="Cartão" hint={card && form.date ? `${f.kind === 'INCOME' ? 'Estorno na' : 'Cai na'} fatura de ${monthTitle(invoiceMonthFor(form.date, card.closingDay))}` : undefined}>
            <Select value={form.cardId} onChange={(cardId) => set({ cardId })} placeholder="Escolha o cartão"
              options={cards.map((c) => ({ value: c.id, label: c.name }))} />
          </Field>
        ) : (
          <Field label={transfer ? 'De' : 'Conta'}>
            <Select value={f.accountId} onChange={(accountId) => set({ accountId })} placeholder="Escolha a conta"
              options={usable.map((a) => ({ value: a.id, label: a.name }))} />
          </Field>
        )}
        {transfer && (
          <Field label="Para" error={f.toAccountId && f.toAccountId === f.accountId ? 'Escolha contas diferentes' : undefined}>
            <Select value={f.toAccountId ?? ''} onChange={(toAccountId) => set({ toAccountId })} placeholder="Conta de destino"
              options={usable.map((a) => ({ value: a.id, label: a.name }))} />
          </Field>
        )}
        {canSplit && (
          <Field label="Parcelas" hint={parts ? `${parts.length}x de R$ ${parts[parts.length - 1].replace('.', ',')}${parts[0] !== parts[1] ? ` (1ª de R$ ${parts[0].replace('.', ',')})` : ''}, uma por fatura` : undefined}>
            <Select value={String(form.installments ?? 1)} onChange={(v) => set({ installments: Number(v) })}
              options={INSTALLMENTS.map((n) => ({ value: String(n), label: n === 1 ? 'À vista' : `${n}x` }))} />
          </Field>
        )}
        {canRepeat && (
          <SegmentedControl label="Repetir" size="sm" fullWidth value={form.repeat ?? 'NONE'} onChange={(r) => set({ repeat: r })}
            options={[{ value: 'NONE', label: 'Não' }, { value: 'MONTHLY', label: 'Todo mês' }, { value: 'WEEKLY', label: 'Toda semana' }]} />
        )}
        {(f.kind === 'INCOME' || f.kind === 'EXPENSE') && (
          <Field label="Categoria">
            <Select value={f.categoryId} onChange={(categoryId) => set({ categoryId })} placeholder="Sem categoria"
              options={[{ value: '', label: 'Sem categoria' }, ...cats.map((c) => ({ value: c.id, label: c.name, color: c.color }))]} />
          </Field>
        )}
        <Field label="Descrição">
          <Input value={f.description} maxLength={120} placeholder={f.kind === 'RESERVE' ? 'Reserva Espanha' : transfer ? 'Transferência' : 'Ex.: mercado da semana'}
            onChange={(e) => set({ description: e.target.value })} />
        </Field>
        {error && <p role="alert" className="text-sm text-negative">{error}</p>}
        {repeating && <p className="text-xs text-content-secondary">A partir de {formatDay(form.date)}, {form.repeat === 'MONTHLY' ? 'todo mês' : 'toda semana'}. Os lançamentos aparecem sozinhos no dia.</p>}
        <Button type="submit" fullWidth isLoading={create.isPending || createRule.isPending || update.isPending} disabled={!('body' in built) || del.isPending}>Salvar</Button>
        {tx && <Button variant="ghost" icon={Trash2} fullWidth isLoading={del.isPending} onClick={remove}>Apagar</Button>}
      </form>
    </Modal>
  );
}
