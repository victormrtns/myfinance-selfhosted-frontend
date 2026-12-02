import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, CreditCard, Pencil } from 'lucide-react';
import { Button, Card, Field, IconButton, Input, Modal, SectionHeader } from '../../components/ui';
import type { CardDto } from '../../api/types';
import { formatBRL, parseDecimalInput, parseMoneyInput } from '../../lib/money';
import { formatDay } from '../body/format';
import { apiMessage } from '../transactions/api';
import { useCards, useCreateCard, useDebts, useUpdateCard } from './api';
import { toMoneyInput } from './logic';

const dayOk = (s: string) => /^\d{1,2}$/.test(s) && Number(s) >= 1 && Number(s) <= 31;

function CardFormModal({ card, onClose }: { card?: CardDto; onClose(): void }) {
  const create = useCreateCard();
  const update = useUpdateCard();
  const [name, setName] = useState(card?.name ?? '');
  const [closing, setClosing] = useState(card ? String(card.closingDay) : '');
  const [due, setDue] = useState(card ? String(card.dueDay) : '');
  const [limit, setLimit] = useState(card?.limit ? toMoneyInput(card.limit) : '');
  const [debt, setDebt] = useState(card && Number(card.initialDebt) ? toMoneyInput(card.initialDebt) : '');
  const limitValue = limit.trim() ? parseMoneyInput(limit) : null;
  const debtValue = debt.trim() ? parseDecimalInput(debt) : 0;
  const limitBad = !!limit.trim() && !limitValue;
  const debtBad = Number.isNaN(debtValue) || debtValue < 0;
  const valid = !!name.trim() && dayOk(closing) && dayOk(due) && !limitBad && !debtBad;
  const pending = create.isPending || update.isPending;
  const error = apiMessage(create.error ?? update.error, 'Não deu para salvar. Tente de novo.');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    const body = { name: name.trim(), closingDay: Number(closing), dueDay: Number(due), limit: limitValue, initialDebt: debtValue.toFixed(2) };
    if (card) update.mutate({ id: card.id, ...body }, { onSuccess: onClose });
    else create.mutate(body, { onSuccess: onClose });
  };

  return (
    <Modal isOpen onClose={onClose} title={card ? 'Editar cartão' : 'Novo cartão'} dismissible={!pending}>
      <form className="space-y-4" onSubmit={submit}>
        <Field label="Nome"><Input value={name} maxLength={60} placeholder="Ex.: Nubank Roxinho" onChange={(e) => setName(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Dia do fechamento" error={closing && !dayOk(closing) ? '1 a 31' : undefined}>
            <Input inputMode="numeric" placeholder="Ex.: 3" value={closing} onChange={(e) => setClosing(e.target.value)} />
          </Field>
          <Field label="Dia do vencimento" error={due && !dayOk(due) ? '1 a 31' : undefined}>
            <Input inputMode="numeric" placeholder="Ex.: 10" value={due} onChange={(e) => setDue(e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Limite (opcional)" error={limitBad ? 'Valor inválido' : undefined}>
            <Input inputMode="decimal" placeholder="0,00" value={limit} onChange={(e) => setLimit(e.target.value)} />
          </Field>
          <Field label="Dívida inicial" hint="O que já deve hoje" error={debtBad ? 'Valor inválido' : undefined}>
            <Input inputMode="decimal" placeholder="0,00" value={debt} onChange={(e) => setDebt(e.target.value)} />
          </Field>
        </div>
        {error && <p role="alert" className="text-sm text-negative">{error}</p>}
        <Button type="submit" fullWidth isLoading={create.isPending || (update.isPending && update.variables?.archived === undefined)} disabled={!valid}>Salvar</Button>
        {card && (
          <Button variant="ghost" fullWidth isLoading={update.isPending && update.variables?.archived !== undefined}
            onClick={() => update.mutate({ id: card.id, archived: !card.archived }, { onSuccess: onClose })}>
            {card.archived ? 'Reativar cartão' : 'Arquivar cartão'}
          </Button>
        )}
      </form>
    </Modal>
  );
}

export function CardsSection() {
  const cards = useCards();
  const debts = useDebts();
  const [modal, setModal] = useState<{ card?: CardDto } | null>(null);
  if (!cards.data) return null; // loading, or an API without cards: the page works without this section
  const nextDue = (id: string) => debts.data?.cards.find((d) => d.cardId === id)?.nextDue;

  return (
    <Card className="space-y-3">
      <SectionHeader title="Cartões" trailing={<Button size="sm" variant="secondary" className="min-h-[44px]" onClick={() => setModal({})}>Novo cartão</Button>} />
      {cards.data.length === 0 && <p className="text-sm text-content-secondary">Cadastre um cartão para lançar compras na fatura.</p>}
      <ul className="divide-y divide-line">
        {cards.data.map((c) => {
          const due = nextDue(c.id);
          return (
            <li key={c.id} className={`flex min-h-[56px] items-center gap-2 py-2 text-sm ${c.archived ? 'opacity-60' : ''}`}>
              <Link to={`/cartoes/${c.id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl py-1 hover:bg-surface-sunken">
                <CreditCard className="h-5 w-5 shrink-0 text-content-secondary" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{c.name}{c.archived && ' (arquivado)'}</span>
                  <span className="block truncate text-xs text-content-secondary">
                    {[c.availableLimit !== null && `Disponível ${formatBRL(c.availableLimit)}`, due && `Vence ${formatDay(due.date).slice(0, 5)} · ${formatBRL(due.amount)}`].filter(Boolean).join(' · ') || 'Sem fatura a pagar'}
                  </span>
                </span>
                <span className={`font-semibold tabular-nums ${Number(c.currentDebt) > 0 ? 'text-negative' : ''}`}>{formatBRL(c.currentDebt)}</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-content-tertiary" aria-hidden />
              </Link>
              <IconButton icon={Pencil} label={`Editar ${c.name}`} onClick={() => setModal({ card: c })} />
            </li>
          );
        })}
      </ul>
      {modal && <CardFormModal card={modal.card} onClose={() => setModal(null)} />}
    </Card>
  );
}
