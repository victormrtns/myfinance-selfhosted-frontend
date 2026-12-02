import { useState, type FormEvent } from 'react';
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Flame, Trash2 } from 'lucide-react';
import { Button, Card, DatePicker, EmptyState, ErrorState, Field, Input, Modal, SectionHeader, SegmentedControl, Skeleton, Textarea, useConfirm } from '../../components/ui';
import { useConfetti } from '../../context/ConfettiContext';
import { useToastContext } from '../../context/ToastContext';
import { todayLocal } from '../../lib/dates';
import { formatBRL, formatSignedBRL, parseMoneyInput } from '../../lib/money';
import { formatDay } from '../body/format';
import { useGoals } from '../goals/api';
import { monthLabel } from '../goals/format';
import { apiMessage } from '../transactions/api';
import { useAddBtcEntry, useBtcEntries, useBtcSummary, useDeleteBtcEntry } from './api';
import { formatBtc, formatSats, hodlStreak, maskSatsInput, parseSatsInput, quoteTime } from './logic';

function EntryModal({ onClose }: { onClose(): void }) {
  const add = useAddBtcEntry();
  const { showConfetti } = useConfetti();
  const toast = useToastContext();
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [date, setDate] = useState(todayLocal());
  const [sats, setSats] = useState('');
  const [note, setNote] = useState('');
  const [paid, setPaid] = useState('');
  const brlPaid = side === 'BUY' && paid.trim() ? parseMoneyInput(paid) : null;
  const parsed = parseSatsInput(sats);
  const error = apiMessage(add.error, 'Não deu para salvar. Tente de novo.');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!parsed || (side === 'BUY' && paid.trim() && !brlPaid)) return;
    add.mutate({ date, sats: side === 'BUY' ? parsed : -parsed, note: note.trim() || null, ...(brlPaid && { brlPaid }) }, {
      onSuccess: (res) => {
        if (res.milestone) { showConfetti(); toast.success(`${formatSats(res.milestone)} sats! Mais um milhão empilhado.`); }
        onClose();
      },
    });
  };

  return (
    <Modal isOpen onClose={onClose} title="Registrar sats" dismissible={!add.isPending}>
      <form className="space-y-4" onSubmit={submit}>
        <SegmentedControl label="Tipo" fullWidth value={side} onChange={setSide}
          options={[{ value: 'BUY', label: 'Compra' }, { value: 'SELL', label: 'Venda' }]} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Data"><DatePicker value={date} onChange={setDate} /></Field>
          <Field label="Sats" error={sats && !parsed ? 'Número inteiro' : undefined}>
            <Input inputMode="numeric" placeholder="0" value={sats} onChange={(e) => setSats(maskSatsInput(e.target.value))} />
          </Field>
        </div>
        {parsed && <p className="text-sm text-content-secondary">{formatBtc(parsed)} BTC</p>}
        {side === 'BUY' && (
          <Field label="R$ pago (opcional)" error={paid.trim() && !brlPaid ? 'Valor inválido' : undefined}>
            <Input inputMode="decimal" placeholder="Sem preço: vale pela cotação atual" value={paid} onChange={(e) => setPaid(e.target.value)} />
          </Field>
        )}
        <Field label="Nota"><Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        {error && <p role="alert" className="text-sm text-negative">{error}</p>}
        <Button type="submit" fullWidth isLoading={add.isPending} disabled={!parsed || !date}>Salvar</Button>
      </form>
    </Modal>
  );
}

function Ring({ pct }: { pct: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0 -rotate-90" role="progressbar" aria-valuenow={Math.floor(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso da meta de sats">
      <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" className="stroke-white/15" />
      <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-gold"
        strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, Math.max(0, pct)) / 100)} />
      <text x="60" y="60" transform="rotate(90 60 60)" textAnchor="middle" dominantBaseline="central" className="fill-white text-xl font-bold">{Math.floor(pct)}%</text>
    </svg>
  );
}

export default function BitcoinPage() {
  const today = todayLocal();
  const summary = useBtcSummary();
  const entries = useBtcEntries();
  const goal = useGoals().data?.goals.find((g) => g.kind === 'BTC_SATS');
  const del = useDeleteBtcEntry();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);

  if (summary.isError && !summary.data) {
    return <ErrorState title="Não deu para carregar o Bitcoin" onRetry={() => summary.refetch()} retryLabel="Tentar de novo" />;
  }
  const s = summary.data;
  const streak = entries.data ? hodlStreak(entries.data, today) : 0;
  const delError = apiMessage(del.error, 'Não deu para apagar. Tente de novo.');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Bitcoin</h1>
        <Button onClick={() => setOpen(true)}>Registrar</Button>
      </div>

      {/* The card is always dark: `dark` switches the tokens inside to their dark values. */}
      {!s ? <Skeleton className="h-48" /> : (
        <Card className="dark space-y-3 bg-gray-900 text-white">
          <div className="flex items-center gap-4">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-rounded text-3xl font-bold tabular-nums tracking-tight">{formatSats(s.totalSats)} <span className="text-base font-normal text-white/60">sats</span></p>
              <p className="text-sm text-white/70">{formatBtc(s.totalSats)} BTC</p>
              <p className="text-lg font-semibold">{s.valueBrl === null ? 'R$ —' : formatBRL(s.valueBrl)}</p>
              {s.quoteAt && <p className="text-xs text-white/50">1 BTC = {formatBRL(s.priceBrl!, { cents: false })} · cotação de {quoteTime(s.quoteAt)}</p>}
            </div>
            <Ring pct={s.progressPct} />
          </div>
          {s.avgPriceBrl && s.gainBrl && (
            <p className="text-sm text-white/70">
              Preço médio {formatBRL(s.avgPriceBrl, { cents: false })}/BTC ·{' '}
              <span className={`font-semibold ${Number(s.gainBrl) < 0 ? 'text-negative' : Number(s.gainBrl) > 0 ? 'text-positive' : ''}`}>
                {formatSignedBRL(s.gainBrl)}{s.gainPct && ` (${Number(s.gainPct) > 0 ? '+' : Number(s.gainPct) < 0 ? '−' : ''}${Math.abs(Number(s.gainPct)).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%)`}
              </span>
            </p>
          )}
          {s.stale && (
            <p className="flex items-center gap-2 text-xs text-warning" role="status">
              <AlertTriangle className="h-4 w-4" aria-hidden />
              {s.quoteAt ? 'Cotação desatualizada: sem conexão com a fonte agora.' : 'Cotação indisponível no momento.'}
            </p>
          )}
          <p className="text-sm text-white/70">
            {formatSats(s.totalSats)} de {formatSats(s.goalSats)} sats
            {goal && (goal.monthlyPace > 0 ? ` · +${formatSats(Math.ceil(goal.monthlyPace))} sats em ${monthLabel(today.slice(0, 7)).toLowerCase()}` : ' · meta atingida')}
          </p>
          {streak > 0 && (
            <p className="flex items-center gap-2 text-sm font-semibold text-gold-text">
              <Flame className="h-5 w-5" aria-hidden /> HODL: {streak} {streak === 1 ? 'mês' : 'meses'} seguidos comprando
            </p>
          )}
        </Card>
      )}

      <Card className="space-y-2">
        <SectionHeader title="Registros" />
        {delError && <p role="alert" className="text-sm text-negative">{delError}</p>}
        {entries.isError && !entries.data && <ErrorState title="Não deu para carregar" onRetry={() => entries.refetch()} retryLabel="Tentar de novo" />}
        {!entries.data && !entries.isError && <Skeleton className="h-24" />}
        {entries.data?.length === 0 && <EmptyState title="Nenhum sat ainda" description="Registre a primeira compra." />}
        <ul className="divide-y divide-line">
          {entries.data?.map((e) => {
            const buy = e.sats > 0;
            const Icon = buy ? ArrowDownLeft : ArrowUpRight;
            return (
              <li key={e.id} className="flex items-center gap-3 py-2 text-sm">
                <Icon className={`h-5 w-5 shrink-0 ${buy ? 'text-positive' : 'text-negative'}`} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{buy ? 'Compra' : 'Venda'} · {formatDay(e.date)}</p>
                  {buy && <p className="text-content-secondary">{e.brlPaid ? `Pago ${formatBRL(e.brlPaid)}` : 'cotação atual'}</p>}
                  {e.note && <p className="truncate text-content-secondary">{e.note}</p>}
                </div>
                <span className={`font-semibold ${buy ? 'text-positive' : 'text-negative'}`}>{buy ? '+' : '−'}{formatSats(Math.abs(e.sats))}</span>
                <Button size="sm" variant="ghost" aria-label="Apagar registro" isLoading={del.isPending && del.variables === e.id}
                  onClick={async () => { if (await confirm({ title: 'Apagar este registro?', confirmLabel: 'Apagar', tone: 'danger' })) del.mutate(e.id); }}>
                  <Trash2 className="h-4 w-4" aria-hidden />
                </Button>
              </li>
            );
          })}
        </ul>
      </Card>

      {open && <EntryModal onClose={() => setOpen(false)} />}
    </div>
  );
}
