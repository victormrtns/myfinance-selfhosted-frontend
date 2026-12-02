import { lazy, Suspense, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, Flame, Trash2 } from 'lucide-react';
import { Button, Card, EmptyState, ErrorState, Field, Input, Modal, SectionHeader, SegmentedControl, Select, Skeleton, Textarea, useConfirm, DatePicker } from '../../components/ui';
import { todayLocal } from '../../lib/dates';
import { formatBRL, formatEUR, parseMoneyInput } from '../../lib/money';
import { formatDay } from '../body/format';
import { useGoals } from '../goals/api';
import { paceText } from '../goals/format';
import { apiMessage, useAccounts, useCelebrate } from '../transactions/api';
import { PortfolioCard } from '../portfolio/PortfolioCard';
import { useAddMove, useDeleteMove, useMoves, useReserves, useReservesSummary, type MoveInput } from './api';

function MoveModal({ reserveId, onClose }: { reserveId: string; onClose(): void }) {
  const add = useAddMove();
  const [kind, setKind] = useState<MoveInput['kind']>('DEPOSIT');
  const [date, setDate] = useState(todayLocal());
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [accountId, setAccountId] = useState('');
  const accounts = useAccounts().data?.filter((a) => !a.archived) ?? [];
  const celebrate = useCelebrate();
  const parsed = parseMoneyInput(amount);
  const error = apiMessage(add.error, 'Não deu para salvar. Tente de novo.');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!parsed) return;
    add.mutate({ reserveId, kind, date, amount: parsed, note: note.trim() || null, ...(accountId && { accountId }) },
      { onSuccess: (res) => { celebrate(res); onClose(); } });
  };

  return (
    <Modal isOpen onClose={onClose} title="Movimentar reserva" dismissible={!add.isPending}>
      <form className="space-y-4" onSubmit={submit}>
        <SegmentedControl label="Tipo" fullWidth value={kind} onChange={setKind}
          options={[{ value: 'DEPOSIT', label: 'Depósito' }, { value: 'WITHDRAW', label: 'Retirada' }]} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Data"><DatePicker value={date} onChange={setDate} /></Field>
          <Field label="Valor (R$)" error={amount && !parsed ? 'Valor inválido' : undefined}>
            <Input inputMode="decimal" placeholder="0,00" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
        </div>
        {accounts.length > 0 && (
          <Field label="Conta (opcional)" hint={kind === 'DEPOSIT' ? 'O valor sai desta conta' : 'O valor volta para esta conta'}>
            <Select value={accountId} onChange={setAccountId} placeholder="Nenhuma"
              options={[{ value: '', label: 'Nenhuma' }, ...accounts.map((a) => ({ value: a.id, label: a.name }))]} />
          </Field>
        )}
        <Field label="Nota"><Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        {error && <p role="alert" className="text-sm text-negative">{error}</p>}
        <Button type="submit" fullWidth isLoading={add.isPending} disabled={!parsed || !date}>Salvar</Button>
      </form>
    </Modal>
  );
}

function SpainReserve() {
  const reserves = useReserves();
  const spain = reserves.data?.find((r) => r.currency === 'BRL');
  const streak = useReservesSummary().data?.monthlyDepositStreak ?? 0;
  const moves = useMoves(spain?.id);
  const goal = useGoals().data?.goals.find((g) => g.id === spain?.goalId);
  const del = useDeleteMove();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);

  if (reserves.isError && !reserves.data) {
    return <ErrorState title="Não deu para carregar as reservas" onRetry={() => reserves.refetch()} retryLabel="Tentar de novo" />;
  }
  if (!spain) return <Skeleton className="h-48" />;

  const target = goal?.target ?? 70000;
  // The goal counts BRL + EUR at today's quote; fall back to the BRL balance while it loads.
  const total = goal?.current ?? Number(spain.balance);
  const parts = goal?.reserve && Number(goal.reserve.eur) > 0 ? goal.reserve : null;
  const pct = Math.min(100, Math.max(0, (total / target) * 100));
  const delError = apiMessage(del.error, 'Não deu para apagar. Tente de novo.');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Reservas</h1>
        <Button onClick={() => setOpen(true)}>Movimentar</Button>
      </div>

      <Card className="space-y-2">
        <p className="text-sm font-semibold text-content-secondary">{spain.name}</p>
        <p className="font-rounded text-3xl font-bold tabular-nums">{formatBRL(total)}</p>
        {parts && (
          <p className="text-sm text-content-secondary">
            {formatBRL(parts.brl)} + {formatEUR(parts.eur)}{parts.eurInBrl ? ` (${formatBRL(parts.eurInBrl)})` : ''}
            {parts.stale && ' · cotação desatualizada'}
          </p>
        )}
        <p className="text-sm text-content-secondary">{Math.floor(pct)}% de {formatBRL(target, { cents: false })}</p>
        <div className="h-2 rounded-full bg-surface-sunken" role="progressbar" aria-valuenow={Math.floor(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso da reserva">
          <div className="h-2 rounded-full bg-brand-fill" style={{ width: `${pct}%` }} />
        </div>
        {goal && <p className="text-sm">{paceText(goal, todayLocal())}</p>}
        {streak > 0 && (
          <p className="flex items-center gap-2 text-sm font-semibold text-gold-text">
            <Flame className="h-5 w-5" aria-hidden /> {streak === 1 ? '1 mês guardando' : `${streak} meses seguidos guardando`}
          </p>
        )}
      </Card>

      <Card className="space-y-2">
        <SectionHeader title="Movimentações" />
        {delError && <p role="alert" className="text-sm text-negative">{delError}</p>}
        {moves.isError && !moves.data && <ErrorState title="Não deu para carregar" onRetry={() => moves.refetch()} retryLabel="Tentar de novo" />}
        {!moves.data && !moves.isError && <Skeleton className="h-24" />}
        {moves.data?.length === 0 && <EmptyState title="Nenhuma movimentação ainda" description="Registre o primeiro depósito." />}
        <ul className="divide-y divide-line">
          {moves.data?.map((m) => {
            const dep = m.kind === 'DEPOSIT';
            const fx = !!m.pairedMoveId; // withdrawal that paid an euro buy: deleted from the Euro tab
            const Icon = dep ? ArrowDownLeft : ArrowUpRight;
            return (
              <li key={m.id} className="flex items-center gap-3 py-2 text-sm">
                <Icon className={`h-5 w-5 shrink-0 ${dep ? 'text-positive' : 'text-negative'}`} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{fx ? 'Compra de euro' : dep ? 'Depósito' : 'Retirada'} · {formatDay(m.date)}</p>
                  {fx ? <p className="truncate text-content-secondary">Apague pela aba Euro</p> : m.note && <p className="truncate text-content-secondary">{m.note}</p>}
                </div>
                <span className={`font-semibold ${dep ? 'text-positive' : 'text-negative'}`}>{dep ? '+' : '−'}{formatBRL(m.amount)}</span>
                {!fx && <Button size="sm" variant="ghost" aria-label="Apagar movimentação" isLoading={del.isPending && del.variables?.moveId === m.id}
                  onClick={async () => { if (await confirm({ title: 'Apagar esta movimentação?', confirmLabel: 'Apagar', tone: 'danger' })) del.mutate({ reserveId: spain.id, moveId: m.id }); }}>
                  <Trash2 className="h-4 w-4" aria-hidden />
                </Button>}
              </li>
            );
          })}
        </ul>
      </Card>

      {open && <MoveModal reserveId={spain.id} onClose={() => setOpen(false)} />}
    </div>
  );
}

const BitcoinPage = lazy(() => import('../bitcoin/BitcoinPage'));
const EuroPage = lazy(() => import('./EuroPage'));
const ContributionsPage = lazy(() => import('../contributions/ContributionsPage'));
const TABS = { spain: '/reservas', euro: '/reservas/euro', btc: '/reservas/bitcoin', aportes: '/reservas/aportes' } as const;
type Tab = keyof typeof TABS;

/** "Espanha | Euro | Bitcoin | Aportes" tabs: /reservas, /reservas/euro, /reservas/bitcoin and /reservas/aportes (keeps the bottom bar at its size). */
export default function ReservesPage() {
  const path = useLocation().pathname;
  const tab: Tab = path.endsWith('/bitcoin') ? 'btc' : path.endsWith('/euro') ? 'euro' : path.endsWith('/aportes') ? 'aportes' : 'spain';
  const navigate = useNavigate();
  return (
    <div className="space-y-4">
      <PortfolioCard />
      <SegmentedControl label="Reserva" fullWidth value={tab} onChange={(v: Tab) => navigate(TABS[v], { replace: true })}
        options={[{ value: 'spain', label: 'Espanha' }, { value: 'euro', label: 'Euro' }, { value: 'btc', label: 'Bitcoin' }, { value: 'aportes', label: 'Aportes' }]} />
      {tab === 'spain' ? <SpainReserve /> : (
        <Suspense fallback={<Skeleton className="h-48" />}>{tab === 'btc' ? <BitcoinPage /> : tab === 'aportes' ? <ContributionsPage /> : <EuroPage />}</Suspense>
      )}
    </div>
  );
}
