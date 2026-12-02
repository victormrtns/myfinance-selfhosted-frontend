import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Card, EmptyState, ErrorState, IconButton, SegmentedControl, Skeleton } from '../../components/ui';
import { BudgetView } from '../budget/BudgetView';
import type { RecurrenceFrequency, TransactionDto } from '../../api/types';
import { CardsSection } from '../cards/CardsSection';
import { useUndoPayment } from '../cards/api';
import { formatDayLabel, todayLocal } from '../../lib/dates';
import { useReserves } from '../reserves/api';
import { AccountsSection } from './AccountsSection';
import { RecurrencesSection } from './RecurrencesSection';
import { Summary } from './Summary';
import { TxModal } from './TxModal';
import { TxRow } from './TxRow';
import { useAccounts, useCategories, useSummary, useTransactions } from './api';
import { groupByDay, monthTitle, shiftMonth } from './logic';

export default function TransactionsPage() {
  const today = todayLocal();
  const [month, setMonth] = useState(today.slice(0, 7));
  const summary = useSummary(month);
  const txs = useTransactions(month);
  const accounts = useAccounts();
  const categories = useCategories();
  const spain = useReserves().data?.find((r) => r.currency === 'BRL');
  const [modal, setModal] = useState<{ tx?: TransactionDto; repeat?: RecurrenceFrequency } | null>(null);
  const hasAccount = !!accounts.data?.some((a) => !a.archived);
  const undoPayment = useUndoPayment();
  const open = (t: TransactionDto) => (t.kind === 'CARD_PAYMENT' ? undoPayment(t) : setModal({ tx: t }));
  const budget = useLocation().pathname.endsWith('/orcamento');
  const navigate = useNavigate();

  return (
    <div className="space-y-4 pb-20 md:pb-0">{/* room for the FAB over the last account row */}
      <h1 className="text-2xl font-bold">Movimentações</h1>
      <SegmentedControl label="Visão" fullWidth value={budget ? 'budget' : 'list'}
        onChange={(v) => navigate(v === 'budget' ? '/movimentacoes/orcamento' : '/movimentacoes', { replace: true })}
        options={[{ value: 'list', label: 'Extrato' }, { value: 'budget', label: 'Orçamento' }]} />

      <div className="flex items-center justify-between rounded-2xl bg-surface-sunken p-1">
        <IconButton icon={ChevronLeft} label="Mês anterior" onClick={() => setMonth(shiftMonth(month, -1))} />
        <span className="font-semibold" aria-live="polite">{monthTitle(month)}</span>
        <IconButton icon={ChevronRight} label="Próximo mês" onClick={() => setMonth(shiftMonth(month, 1))} />
      </div>

      {budget ? <BudgetView month={month} /> : <>
      {summary.data ? <Summary s={summary.data} /> : summary.isError ? null : <Skeleton className="h-36" />}

      <Card className="space-y-2">
        {txs.isError && !txs.data && <ErrorState title="Não deu para carregar" onRetry={() => txs.refetch()} retryLabel="Tentar de novo" />}
        {!txs.data && !txs.isError && <Skeleton className="h-24" />}
        {txs.data?.length === 0 && <EmptyState title="Nada lançado neste mês" description={hasAccount ? 'Toque em + para registrar.' : 'Crie uma conta abaixo para começar.'} />}
        {txs.data && groupByDay(txs.data).map((g) => (
          <section key={g.day}>
            <h2 className="px-2 pb-1 pt-2 text-xs font-semibold uppercase text-content-tertiary">{formatDayLabel(g.day, today)}</h2>
            <ul>
              {g.items.map((t) => <TxRow key={t.id} t={t} reserveName={spain?.name ?? 'Reserva Espanha'} onOpen={() => open(t)} />)}
            </ul>
          </section>
        ))}
      </Card>

      {hasAccount && <RecurrencesSection onNew={() => setModal({ repeat: 'MONTHLY' })} />}
      {accounts.data && <AccountsSection accounts={accounts.data} />}
      <CardsSection />
      </>}

      {hasAccount && (
        <button type="button" aria-label="Novo lançamento" onClick={() => setModal({})}
          className="fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-brand-fill text-white shadow-floating active:scale-95 md:bottom-8 md:right-8">
          <Plus className="h-6 w-6" aria-hidden />
        </button>
      )}

      {modal && (
        <TxModal tx={modal.tx} accounts={accounts.data ?? []} categories={categories.data ?? []} reserveId={spain?.id} repeat={modal.repeat} onClose={() => setModal(null)} />
      )}
    </div>
  );
}
