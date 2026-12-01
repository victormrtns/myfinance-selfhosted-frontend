import { useState } from 'react';
import { ChevronLeft, ChevronRight, PiggyBank, Plus } from 'lucide-react';
import { Card, EmptyState, ErrorState, IconButton, Skeleton } from '../../components/ui';
import type { TransactionDto } from '../../api/types';
import { formatDayLabel, todayLocal } from '../../lib/dates';
import { formatBRL } from '../../lib/money';
import { useReserves } from '../reserves/api';
import { AccountsSection } from './AccountsSection';
import { Summary } from './Summary';
import { TxModal } from './TxModal';
import { useAccounts, useCategories, useSummary, useTransactions } from './api';
import { groupByDay, monthTitle, shiftMonth } from './logic';

function TxRow({ t, reserveName, onOpen }: { t: TransactionDto; reserveName: string; onOpen(): void }) {
  const reserve = t.kind === 'RESERVE';
  const sign = t.kind === 'INCOME' ? '+' : t.kind === 'EXPENSE' ? '−' : '';
  return (
    <li>
      <button type="button" onClick={onOpen}
        className={`flex min-h-[56px] w-full items-center gap-3 rounded-xl px-2 py-2 text-left text-sm hover:bg-surface-sunken ${reserve ? 'bg-gold/10' : ''}`}>
        {reserve
          ? <PiggyBank className="h-5 w-5 shrink-0 text-gold" aria-hidden />
          : <span className="mx-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-line" style={t.categoryColor ? { backgroundColor: t.categoryColor } : undefined} aria-hidden />}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{t.description}</span>
          <span className="block truncate text-xs text-content-secondary">
            {reserve ? `${t.description === reserveName ? '' : `${reserveName} · `}${t.reserveKind === 'WITHDRAW' ? 'retirada' : 'depósito'}` : t.categoryName ?? 'Sem categoria'} · {t.accountName}
          </span>
        </span>
        <span className={`shrink-0 font-semibold tabular-nums ${reserve ? 'text-gold' : t.kind === 'INCOME' ? 'text-positive' : ''}`}>{sign}{formatBRL(t.amount)}</span>
      </button>
    </li>
  );
}

export default function TransactionsPage() {
  const today = todayLocal();
  const [month, setMonth] = useState(today.slice(0, 7));
  const summary = useSummary(month);
  const txs = useTransactions(month);
  const accounts = useAccounts();
  const categories = useCategories();
  const spain = useReserves().data?.[0];
  const [modal, setModal] = useState<{ tx?: TransactionDto } | null>(null);
  const hasAccount = !!accounts.data?.some((a) => !a.archived);

  return (
    <div className="space-y-4 pb-20 md:pb-0">{/* room for the FAB over the last account row */}
      <h1 className="text-2xl font-bold">Movimentações</h1>

      <div className="flex items-center justify-between rounded-2xl bg-surface-sunken p-1">
        <IconButton icon={ChevronLeft} label="Mês anterior" onClick={() => setMonth(shiftMonth(month, -1))} />
        <span className="font-semibold" aria-live="polite">{monthTitle(month)}</span>
        <IconButton icon={ChevronRight} label="Próximo mês" onClick={() => setMonth(shiftMonth(month, 1))} />
      </div>

      {summary.data ? <Summary s={summary.data} /> : summary.isError ? null : <Skeleton className="h-36" />}

      <Card className="space-y-2">
        {txs.isError && !txs.data && <ErrorState title="Não deu para carregar" onRetry={() => txs.refetch()} retryLabel="Tentar de novo" />}
        {!txs.data && !txs.isError && <Skeleton className="h-24" />}
        {txs.data?.length === 0 && <EmptyState title="Nada lançado neste mês" description={hasAccount ? 'Toque em + para registrar.' : 'Crie uma conta abaixo para começar.'} />}
        {txs.data && groupByDay(txs.data).map((g) => (
          <section key={g.day}>
            <h2 className="px-2 pb-1 pt-2 text-xs font-semibold uppercase text-content-tertiary">{formatDayLabel(g.day, today)}</h2>
            <ul>
              {g.items.map((t) => <TxRow key={t.id} t={t} reserveName={spain?.name ?? 'Reserva Espanha'} onOpen={() => setModal({ tx: t })} />)}
            </ul>
          </section>
        ))}
      </Card>

      {accounts.data && <AccountsSection accounts={accounts.data} />}

      {hasAccount && (
        <button type="button" aria-label="Novo lançamento" onClick={() => setModal({})}
          className="fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-brand-fill text-white shadow-floating active:scale-95 md:bottom-8 md:right-8">
          <Plus className="h-6 w-6" aria-hidden />
        </button>
      )}

      {modal && (
        <TxModal tx={modal.tx} accounts={accounts.data ?? []} categories={categories.data ?? []} reserveId={spain?.id} onClose={() => setModal(null)} />
      )}
    </div>
  );
}
