import { useState, type ReactNode } from 'react';
import { Award, Bitcoin, ChevronLeft, ChevronRight, Dumbbell, Flame, Scale, Wallet } from 'lucide-react';
import { Badge, Card, ErrorState, IconButton, Skeleton } from '../../components/ui';
import { todayLocal } from '../../lib/dates';
import { formatBRL, formatEUR, formatSignedBRL } from '../../lib/money';
import { formatBtc } from '../bitcoin/logic';
import { formatRate } from '../reserves/fx';
import { formatNum } from '../body/format';
import { monthLabel } from '../goals/format';
import { shiftMonth } from '../transactions/logic';
import { dayMonth, diff, signed, toneOf } from '../training/logic';
import { useMonthClose, type MonthClose as Close } from './api';

const shortMonth = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });
const short = (m: string) => shortMonth.format(new Date(`${m}-01T00:00:00Z`)).replace('.', '');
const longMonth = (m: string) => `${monthLabel(m)} de ${m.slice(0, 4)}`;
const TONE = { good: 'text-positive', bad: 'text-negative', neutral: 'text-content-tertiary' } as const;
const pctChange = (now: string | null, prev: string | null) =>
  now && prev && Number(prev) > 0 ? Math.round((Number(now) / Number(prev) - 1) * 1000) / 10 : null;

/** "+R$ 400,00 vs dez", green when the change is good. `text` is the already formatted change. */
function Delta({ n, text, vs, downIsGood, extra }: { n: number | null; text: string | null; vs: string; downIsGood?: boolean; extra?: string }) {
  if (n === null || text === null) return null;
  return <span className={`text-xs font-semibold tabular-nums ${TONE[toneOf(n, downIsGood)]}`}>{text} vs {vs}{extra}</span>;
}

const Title = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
  <h3 className="flex items-center gap-2 font-rounded text-lg font-semibold">{icon}{children}</h3>
);
const icon = (I: typeof Wallet) => <I className="h-4 w-4 text-content-secondary" aria-hidden />;

function Saved({ s, vs }: { s: Close['saved']; vs: string }) {
  const total = Number(s.total), min = Number(s.min);
  const scale = Math.max(total, min, 1) * 1.1;
  const change = total - Number(s.prev);
  return (
    <Card className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <Title icon={<span className="h-2.5 w-2.5 rounded-full bg-gold" aria-hidden />}>Guardado</Title>
        <Delta n={change} text={formatSignedBRL(change)} vs={vs} />
      </div>
      <p className="flex flex-wrap items-baseline gap-2">
        <span className="font-rounded text-3xl font-bold tabular-nums">{formatBRL(total, { cents: false })}</span>
        <span className="text-sm text-content-secondary">de {formatBRL(min, { cents: false })} de mínimo{s.minIsSuggested ? ' sugerido' : ''}</span>
      </p>
      <div className="relative h-[18px]" aria-hidden>
        <div className="absolute inset-x-0 top-[5px] h-2 rounded-full bg-surface-sunken" />
        <div className="absolute left-0 top-[5px] h-2 rounded-full bg-brand-fill" style={{ width: `${(total / scale) * 100}%` }} />
        <div className="absolute top-0 h-[18px] w-[3px] rounded-sm bg-gold" style={{ left: `${(min / scale) * 100}%` }} />
      </div>
      <p className="flex justify-between gap-2 text-xs text-content-tertiary">
        <span>
          {min > 0 ? `${Math.round((total / min) * 100)}% do mínimo` : 'sem mínimo'}
          {s.incomePct !== null ? ` · você guardou ${Math.round(s.incomePct)}% da renda` : ''}
          {s.stale ? ' · sem cotação de algum bitcoin' : ''}
        </span>
        <span>mínimo</span>
      </p>
    </Card>
  );
}

function Finance({ f, vs }: { f: Close['finance']; vs: string }) {
  const d = (k: 'income' | 'expenses' | 'balance') => Number(f[k]) - Number(f.prev[k]);
  const rows = [
    { label: 'Receitas', value: formatBRL(f.income, { cents: false }), n: d('income'), down: false, extra: '' },
    { label: 'Despesas', value: formatBRL(f.expenses, { cents: false }), n: d('expenses'), down: true, extra: d('expenses') < 0 ? ' · gastou menos' : d('expenses') > 0 ? ' · gastou mais' : '' },
  ];
  const bal = Number(f.balance);
  return (
    <Card className="space-y-1">
      <Title icon={icon(Wallet)}>Finanças</Title>
      {rows.map((r) => (
        <div key={r.label} className="flex items-center justify-between border-b border-line-subtle py-2">
          <span className="text-sm text-content-secondary">{r.label}</span>
          <div className="text-right">
            <p className="font-bold tabular-nums">{r.value}</p>
            <Delta n={r.n} text={formatSignedBRL(r.n)} vs={vs} downIsGood={r.down} extra={r.extra} />
          </div>
        </div>
      ))}
      <div className="flex items-center justify-between pt-2">
        <span className="text-sm font-semibold">Saldo</span>
        <div className="text-right">
          <p className={`font-bold tabular-nums ${TONE[toneOf(bal)]}`}>{formatSignedBRL(bal)}</p>
          <Delta n={d('balance')} text={formatSignedBRL(d('balance'))} vs={vs} />
        </div>
      </div>
    </Card>
  );
}

function Training({ t, vs }: { t: Close['training']; vs: string }) {
  const total = t.jiu + t.gym;
  const sides = [
    { label: 'Jiu-jitsu', n: t.jiu, prev: t.prev.jiu, color: 'bg-brand-fill' },
    { label: 'Academia', n: t.gym, prev: t.prev.gym, color: 'bg-gold' },
  ];
  return (
    <Card className="space-y-3">
      <Title icon={icon(Dumbbell)}>Treinos</Title>
      <div className="grid grid-cols-2 gap-3">
        {sides.map((s) => (
          <div key={s.label}>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-content-secondary"><span className={`h-2 w-2 rounded-sm ${s.color}`} aria-hidden />{s.label}</p>
            <p className="font-rounded text-3xl font-bold tabular-nums">{s.n}</p>
            <Delta n={s.n - s.prev} text={signed(s.n - s.prev)} vs={vs} />
          </div>
        ))}
      </div>
      {total > 0 && (
        <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
          {sides.map((s) => <span key={s.label} className={s.color} style={{ width: `${(s.n / total) * 100}%` }} />)}
        </div>
      )}
      <p className="text-xs text-content-tertiary">{total} {total === 1 ? 'treino' : 'treinos'} · {formatNum(t.minutes)} minutos no mês</p>
    </Card>
  );
}

function Ring({ pct }: { pct: number }) {
  const c = 2 * Math.PI * 15;
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90" aria-hidden>
      <circle cx="18" cy="18" r="15" fill="none" strokeWidth="5" className="stroke-surface-sunken" />
      <circle cx="18" cy="18" r="15" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-positive" strokeDasharray={`${(pct / 100) * c} ${c}`} />
    </svg>
  );
}

function DietBody({ d, b, vs }: { d: Close['diet']; b: Close['body']; vs: string }) {
  const dietDiff = diff(d.pct, d.prev), bodyDiff = diff(b.changeKg, b.prev);
  return (
    <div className="grid grid-cols-2 gap-3">
      <Card className="flex flex-col gap-1.5">
        <h3 className="flex items-center gap-2 font-rounded font-semibold">{icon(Flame)}Dieta</h3>
        <div className="flex items-center gap-2.5">
          {d.pct !== null && <Ring pct={d.pct} />}
          <span className="font-rounded text-2xl font-bold tabular-nums">{d.pct === null ? '—' : `${d.pct}%`}</span>
        </div>
        <span className="text-sm text-content-secondary">{d.pct === null ? 'sem dias com meta' : 'dos dias na dieta'}</span>
        <Delta n={dietDiff} text={dietDiff === null ? null : `${signed(dietDiff)} p.p.`} vs={vs} />
      </Card>
      <Card className="flex flex-col gap-1.5">
        <h3 className="flex items-center gap-2 font-rounded font-semibold">{icon(Scale)}Corpo</h3>
        <span className="font-rounded text-2xl font-bold leading-9 tabular-nums">{b.changeKg === null ? '—' : `${signed(b.changeKg)} kg`}</span>
        <span className="text-sm tabular-nums text-content-secondary">
          {b.weightKg === null || !b.weightDate ? 'sem pesagem' : `${formatNum(b.weightKg)} kg em ${dayMonth(b.weightDate)}`}
        </span>
        <Delta n={bodyDiff} text={bodyDiff === null ? null : `${signed(bodyDiff)} kg`} vs={vs} downIsGood />
      </Card>
    </div>
  );
}

function Portfolio({ p, asOf, vs }: { p: Close['portfolio']; asOf: string; vs: string }) {
  const change = p.valueBrl !== null && p.prev.valueBrl !== null ? Number(p.valueBrl) - Number(p.prev.valueBrl) : null;
  const btcQ = pctChange(p.btcPriceBrl, p.prev.btcPriceBrl), eurQ = pctChange(p.eurRate, p.prev.eurRate);
  const q = (n: number | null) => (n === null ? '' : ` · cotação ${signed(n)}% no mês`);
  const satsDiff = p.btc.sats - p.prev.btc.sats, eurDiff = Number(p.eur.eur) - Number(p.prev.eur.eur);
  const sign = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '');
  const rows = [
    { label: 'Bitcoin', sub: `${formatBtc(p.btc.sats)} BTC${q(btcQ)}`, value: p.btc.valueBrl, delta: `${sign(satsDiff)}${formatBtc(Math.abs(satsDiff))} BTC`, n: satsDiff },
    { label: 'Reserva em euro', sub: `${p.eurRate ? formatRate(p.eurRate) : 'sem cotação'}${q(eurQ)}`, value: p.eur.valueBrl, delta: `${sign(eurDiff)}${formatEUR(Math.abs(eurDiff))}`, n: eurDiff, eur: formatEUR(p.eur.eur) },
  ];
  return (
    <Card className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <Title icon={icon(Bitcoin)}>Bitcoin e euro</Title>
        <Delta n={change} text={change === null ? null : formatSignedBRL(change)} vs={vs} />
      </div>
      <div>
        <p className="font-rounded text-3xl font-bold tabular-nums">{p.valueBrl === null ? '—' : formatBRL(p.valueBrl, { cents: false })}</p>
        <p className="text-xs text-content-tertiary">valor em reais na cotação de {dayMonth(asOf)}{p.stale ? ' · cotação desatualizada' : ''}</p>
      </div>
      {rows.map((r) => (
        <div key={r.label} className="flex items-center justify-between gap-2 border-t border-line-subtle pt-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold">{r.label}</p>
            <p className="truncate text-xs text-content-tertiary">{r.sub}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-bold tabular-nums">{r.eur ?? (r.value === null ? '—' : formatBRL(r.value, { cents: false }))}</p>
            {r.n !== 0 && <p className={`text-xs font-semibold tabular-nums ${TONE[toneOf(r.n)]}`}>{r.delta}</p>}
          </div>
        </div>
      ))}
    </Card>
  );
}

function Medals({ m, vs }: { m: Close['medals']; vs: string }) {
  const n = m.items.length;
  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Title icon={icon(Award)}>Medalhas do mês</Title>
        {n > 0 && <Badge tone="brand">{n} {n === 1 ? 'nova' : 'novas'}</Badge>}
      </div>
      {n === 0 ? <p className="text-sm text-content-secondary">Nenhuma medalha neste mês.</p> : (
        <ul className="space-y-2">
          {m.items.map((x) => (
            <li key={x.code} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/15 font-rounded text-sm font-bold text-gold-text" aria-hidden>{x.glyph}</span>
              <span className="text-sm font-medium">{x.name}</span>
            </li>
          ))}
        </ul>
      )}
      <Delta n={n - m.prevCount} text={signed(n - m.prevCount)} vs={vs} />
    </Card>
  );
}

/** REL-01: the month in blocks, each against the previous month (GET /reports/month-close). */
export default function MonthClose() {
  const [month, setMonth] = useState<string | null>(null); // null = the server's default (last month in the first 3 days)
  const q = useMonthClose(month);
  const r = q.data;
  const current = todayLocal().slice(0, 7);
  const shown = month ?? r?.month;
  const vs = r ? short(r.prevMonth) : '';
  const go = (n: number) => shown && setMonth(shiftMonth(shown, n));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <IconButton icon={ChevronLeft} label="Mês anterior" onClick={() => go(-1)} disabled={!shown} />
        <h2 className="font-rounded text-xl font-semibold" aria-live="polite">{shown ? longMonth(shown) : ' '}</h2>
        <IconButton icon={ChevronRight} label="Próximo mês" onClick={() => go(1)} disabled={!shown || shown >= current} />
      </div>
      {q.isError && !r ? <ErrorState title="Não deu para carregar o fechamento" onRetry={() => q.refetch()} retryLabel="Tentar de novo" />
        : !r ? <Skeleton className="h-96" /> : <>
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="font-semibold">
              {r.goals.total === 0 ? 'Nenhuma meta com dados ainda' : `${r.goals.onPace} de ${r.goals.total} ${r.goals.total === 1 ? 'meta' : 'metas'} no ritmo`}
            </p>
            {r.goals.total > 0 && (
              <div className="flex gap-1" aria-hidden>
                {Array.from({ length: r.goals.total }, (_, i) => <span key={i} className={`h-1.5 w-8 rounded-full ${i < r.goals.onPace ? 'bg-positive' : 'bg-warning'}`} />)}
              </div>
            )}
            <span className="text-xs text-content-tertiary">
              Comparado com {longMonth(r.prevMonth).toLowerCase()}{r.month === current ? ` · mês em andamento, até ${dayMonth(r.asOf)}` : ''}
            </span>
          </div>
          <Saved s={r.saved} vs={vs} />
          <Finance f={r.finance} vs={vs} />
          <Training t={r.training} vs={vs} />
          <DietBody d={r.diet} b={r.body} vs={vs} />
          <Portfolio p={r.portfolio} asOf={r.asOf} vs={vs} />
          <Medals m={r.medals} vs={vs} />
        </>}
    </div>
  );
}
