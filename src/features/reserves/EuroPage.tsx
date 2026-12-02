import { useState, type FormEvent } from 'react';
import { AlertTriangle, ArrowDownLeft, Trash2 } from 'lucide-react';
import { Button, Card, DatePicker, EmptyState, ErrorState, Field, Input, Modal, SectionHeader, SegmentedControl, Select, Skeleton, Textarea, useConfirm } from '../../components/ui';
import { useConfetti } from '../../context/ConfettiContext';
import { useToastContext } from '../../context/ToastContext';
import { todayLocal } from '../../lib/dates';
import { formatBRL, formatEUR, formatSignedBRL, parseMoneyInput } from '../../lib/money';
import { formatDay } from '../body/format';
import { apiMessage, useAccounts, useCelebrate } from '../transactions/api';
import { useCreateEurReserve, useDeleteMove, useFxBuy, useFxSummary, useReserves, type FxBuyInput } from './api';
import { effectiveRate, formatRate } from './fx';

function BuyModal({ eurId, brlId, todayRate, onClose }: { eurId: string; brlId?: string; todayRate: string | null; onClose(): void }) {
  const buy = useFxBuy();
  const celebrate = useCelebrate();
  const { showConfetti } = useConfetti();
  const toast = useToastContext();
  const accounts = useAccounts().data?.filter((a) => !a.archived) ?? [];
  const [source, setSource] = useState<FxBuyInput['source']>(brlId ? 'BRL_RESERVE' : 'EXTERNAL');
  const [date, setDate] = useState(todayLocal());
  const [eur, setEur] = useState('');
  const [brl, setBrl] = useState('');
  const [accountId, setAccountId] = useState('');
  const [note, setNote] = useState('');
  const eurAmount = parseMoneyInput(eur);
  const brlAmount = parseMoneyInput(brl);
  const rate = effectiveRate(eurAmount, brlAmount);
  const error = apiMessage(buy.error, 'Não deu para salvar. Tente de novo.');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!eurAmount || !brlAmount) return;
    buy.mutate({
      eurId, date, eurAmount, brlAmount, source, note: note.trim() || null,
      ...(source === 'BRL_RESERVE' ? { fromReserveId: brlId } : accountId ? { accountId } : {}),
    }, {
      onSuccess: (res) => {
        if (res.firstBuy) { showConfetti(); toast.success('Primeiros euros guardados! A Espanha ficou mais perto.'); }
        else celebrate(res);
        onClose();
      },
    });
  };

  return (
    <Modal isOpen onClose={onClose} title="Comprar euro" dismissible={!buy.isPending}>
      <form className="space-y-4" onSubmit={submit}>
        <SegmentedControl label="Origem" fullWidth value={source} onChange={setSource}
          options={[{ value: 'BRL_RESERVE', label: 'Reserva em reais' }, { value: 'EXTERNAL', label: 'Dinheiro de fora' }]} />
        <Field label="Data"><DatePicker value={date} onChange={setDate} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Euros (€)" error={eur && !eurAmount ? 'Valor inválido' : undefined}>
            <Input inputMode="decimal" placeholder="0,00" value={eur} onChange={(e) => setEur(e.target.value)} />
          </Field>
          <Field label="Pago (R$)" error={brl && !brlAmount ? 'Valor inválido' : undefined}>
            <Input inputMode="decimal" placeholder="0,00" value={brl} onChange={(e) => setBrl(e.target.value)} />
          </Field>
        </div>
        <p className="text-sm text-content-secondary" aria-live="polite">
          Cotação efetiva: <strong className="text-content">{rate ? formatRate(rate) : '—'}</strong>
          {todayRate && <> · hoje {formatRate(todayRate)}</>}
        </p>
        {source === 'BRL_RESERVE'
          ? <p className="text-xs text-content-secondary">O valor em reais sai da reserva da Espanha.</p>
          : accounts.length > 0 && (
            <Field label="Conta (opcional)" hint="O valor em reais sai desta conta">
              <Select value={accountId} onChange={setAccountId} placeholder="Nenhuma"
                options={[{ value: '', label: 'Nenhuma' }, ...accounts.map((a) => ({ value: a.id, label: a.name }))]} />
            </Field>
          )}
        <Field label="Nota"><Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        {error && <p role="alert" className="text-sm text-negative">{error}</p>}
        <Button type="submit" fullWidth isLoading={buy.isPending} disabled={!eurAmount || !brlAmount || !date}>Comprar</Button>
      </form>
    </Modal>
  );
}

/** "Euro" tab: euros held, today's value in BRL, gain/loss against the weighted average cost, and every buy. */
export default function EuroPage() {
  const fx = useFxSummary();
  const reserves = useReserves().data;
  const brlId = reserves?.find((r) => r.currency === 'BRL')?.id;
  const accounts = useAccounts().data ?? [];
  const create = useCreateEurReserve();
  const del = useDeleteMove();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);

  if (fx.isError && !fx.data) return <ErrorState title="Não deu para carregar os euros" onRetry={() => fx.refetch()} retryLabel="Tentar de novo" />;
  const s = fx.data;
  if (!s) return <Skeleton className="h-48" />;

  if (!s.reserveId) {
    return (
      <Card className="space-y-3">
        <h1 className="text-2xl font-bold">Euro</h1>
        <p className="text-sm text-content-secondary">Guarde euros para a Espanha: cada compra registra quanto você pagou em reais e conta na meta da reserva.</p>
        {create.error && <p role="alert" className="text-sm text-negative">{apiMessage(create.error, 'Não deu para criar. Tente de novo.')}</p>}
        <Button fullWidth isLoading={create.isPending} onClick={() => create.mutate()}>Criar reserva em euro</Button>
      </Card>
    );
  }

  const gain = s.gainBrl === null ? null : Number(s.gainBrl);
  const tone = gain === null || gain === 0 ? '' : gain > 0 ? 'text-positive' : 'text-negative';
  const pct = s.gainPct === null ? '' : ` (${s.gainPct > 0 ? '+' : s.gainPct < 0 ? '−' : ''}${Math.abs(s.gainPct * 100).toFixed(1).replace('.', ',')}%)`;
  const delError = apiMessage(del.error, 'Não deu para apagar. Tente de novo.');
  const accountName = (id: string | null) => accounts.find((a) => a.id === id)?.name;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Euro</h1>
        <Button onClick={() => setOpen(true)}>Comprar euro</Button>
      </div>

      <Card className="space-y-2">
        <p className="font-rounded text-3xl font-bold tabular-nums tracking-tight">{formatEUR(s.eurBalance)}</p>
        <p className="text-lg font-semibold">{s.valueBrl === null ? 'R$ —' : formatBRL(s.valueBrl)} <span className="text-sm font-normal text-content-secondary">hoje</span></p>
        {gain !== null && Number(s.eurBalance) > 0 && (
          <p className={`text-sm font-semibold ${tone}`}>{gain >= 0 ? 'Ganho' : 'Perda'} {formatSignedBRL(s.gainBrl!)}{pct}</p>
        )}
        <p className="text-sm text-content-secondary">
          Pago {formatBRL(s.brlPaid)}
          {s.avgRate && <> · custo médio {formatRate(s.avgRate)}</>}
          {s.todayRate && <>{s.avgRate ? ' × ' : ' · cotação '}hoje {formatRate(s.todayRate)}</>}
        </p>
        {s.stale && (
          <p className="flex items-center gap-2 text-xs text-warning" role="status">
            <AlertTriangle className="h-4 w-4" aria-hidden />
            {s.todayRate ? 'Cotação desatualizada: sem conexão com a fonte agora.' : 'Cotação indisponível no momento.'}
          </p>
        )}
      </Card>

      <Card className="space-y-2">
        <SectionHeader title="Compras" />
        {delError && <p role="alert" className="text-sm text-negative">{delError}</p>}
        {s.buys.length === 0 && <EmptyState title="Nenhuma compra ainda" description="Registre a primeira compra de euro." />}
        <ul className="divide-y divide-line">
          {s.buys.map((b) => (
            <li key={b.id} className="flex items-center gap-3 py-2 text-sm">
              <ArrowDownLeft className="h-5 w-5 shrink-0 text-positive" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{formatEUR(b.eurAmount)} · {formatDay(b.date)}</p>
                <p className="truncate text-content-secondary">{b.brlAmount && formatBRL(b.brlAmount)}{b.rate && ` · ${formatRate(b.rate)}`}</p>
                <p className="truncate text-content-secondary">{b.source === 'BRL_RESERVE' ? 'Da reserva em reais' : accountName(b.accountId) ?? 'Dinheiro de fora'}</p>
                {b.note && <p className="truncate text-content-secondary">{b.note}</p>}
              </div>
              <Button size="sm" variant="ghost" aria-label="Apagar compra" isLoading={del.isPending && del.variables?.moveId === b.id}
                onClick={async () => {
                  const ok = await confirm({
                    title: 'Apagar esta compra?', confirmLabel: 'Apagar', tone: 'danger',
                    ...(b.source === 'BRL_RESERVE' && { message: 'Os reais voltam para a reserva da Espanha.' }),
                  });
                  if (ok) del.mutate({ reserveId: b.reserveId, moveId: b.id });
                }}>
                <Trash2 className="h-4 w-4" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      </Card>

      {open && <BuyModal eurId={s.reserveId} brlId={brlId} todayRate={s.todayRate} onClose={() => setOpen(false)} />}
    </div>
  );
}
