import { lazy, Suspense, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Badge, Card, EmptyState, ErrorState, Skeleton } from '../../components/ui';
import { formatBRL } from '../../lib/money';
import { formatNum } from '../body/format';
import { STATUS_TONE, formatGoalValue } from '../goals/format';
import { dayMonth } from '../training/logic';
import { useGoalsReport, type GoalReport } from './api';

const GoalChart = lazy(() => import('./GoalChart').then((m) => ({ default: m.GoalChart })));

const LABEL = { AHEAD: 'Adiantado', ON_TRACK: 'No ritmo', BEHIND: 'Atrasado', NO_DATA: 'Sem dados' } as const;
const DIFF_TONE = { AHEAD: 'text-positive', ON_TRACK: '', BEHIND: 'text-negative', NO_DATA: '' } as const;
const dayLong = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const utc = (d: string) => new Date(`${d}T00:00:00Z`);

const value = (g: GoalReport, v: number) => formatGoalValue(v, g.unit);
const signedValue = (g: GoalReport, v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${value(g, Math.abs(v))}`;
const arrivalText = (d: string, today: string) => (d.slice(0, 4) === today.slice(0, 4) ? dayMonth(d) : `${dayMonth(d)}/${d.slice(0, 4)}`);

/** "Perca ~0,9 kg por mês para chegar." — what it takes from here, from the goal's own monthly pace. */
function catchUp(g: GoalReport) {
  if (g.monthlyPace <= 0) return '';
  if (g.kind === 'WEIGHT') return ` Perca ~${formatNum(g.monthlyPace)} kg por mês para chegar.`;
  if (g.unit === 'BRL') return ` Guarde ${formatBRL(g.monthlyPace, { cents: false })} por mês para chegar.`;
  return ` Faltam ${value(g, g.monthlyPace)} por mês para chegar.`;
}

function projectionText(g: GoalReport, today: string): string {
  const p = g.projection;
  if (!p) return 'Sem dados ainda: registre o primeiro valor para ver o ritmo.';
  switch (p.kind) {
    case 'REACHED': return 'Meta atingida.';
    case 'ARRIVES': return `No ritmo atual, chega em ${arrivalText(p.arrival!, today)}.`;
    case 'SHORT': return `No ritmo atual, termina em ${p.pctAtDeadline}% (${value(g, p.valueAtDeadline)}).${catchUp(g)}`;
    case 'NO_PROGRESS': return `Sem avanço nos últimos 60 dias: no ritmo atual, fica em ${p.pctAtDeadline}%.${catchUp(g)}`;
  }
}

function GoalItem({ g, today }: { g: GoalReport; today: string }) {
  const [open, setOpen] = useState(false);
  const canOpen = g.real.length > 0;
  const stats = [
    { label: 'Atual', text: g.current === null ? '—' : value(g, g.current), tone: '' },
    { label: 'Deveria hoje', text: value(g, g.expected), tone: '' },
    { label: 'Diferença', text: g.diff === null ? '—' : signedValue(g, g.diff), tone: DIFF_TONE[g.status] },
  ];
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-rounded font-semibold">
          {g.title} <span className="font-normal text-content-secondary">{value(g, g.target)}</span>
        </h3>
        <span className="flex shrink-0 items-center gap-1">
          <Badge tone={STATUS_TONE[g.status]}>{LABEL[g.status]}</Badge>
          {canOpen && <ChevronDown className={`h-4 w-4 text-content-tertiary transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />}
        </span>
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="min-w-0">
            <dt className="text-xs text-content-tertiary">{s.label}</dt>
            <dd className={`truncate font-semibold tabular-nums ${s.tone}`}>{s.text}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-content-secondary">{projectionText(g, today)}</p>
    </>
  );
  return (
    <Card className="space-y-3">
      {canOpen ? (
        <button type="button" className="block w-full space-y-3 text-left" aria-expanded={open} onClick={() => setOpen(!open)}>{body}</button>
      ) : body}
      {open && (
        <>
          <Suspense fallback={<Skeleton className="h-48" />}><GoalChart goal={g} today={today} /></Suspense>
          <button type="button" className="text-sm font-semibold text-brand" onClick={() => setOpen(false)}>Recolher gráfico</button>
        </>
      )}
    </Card>
  );
}

/** REL-02: every 2027 goal against its ideal line, most behind first (GET /reports/goals). */
export default function GoalsReport() {
  const q = useGoalsReport();
  const r = q.data;
  if (q.isError && !r) return <ErrorState title="Não deu para carregar as metas" onRetry={() => q.refetch()} retryLabel="Tentar de novo" />;
  if (!r) return <Skeleton className="h-96" />;
  const year = r.today.slice(0, 4);
  const yearPct = Math.round(((utc(r.today).getTime() - utc(`${year}-01-01`).getTime()) / (utc(`${Number(year) + 1}-01-01`).getTime() - utc(`${year}-01-01`).getTime())) * 100);
  const count = (s: GoalReport['status']) => r.goals.filter((g) => g.status === s).length;
  const counts = [
    { n: count('BEHIND'), one: 'atrasada', many: 'atrasadas', tone: 'warning' as const },
    { n: count('ON_TRACK'), one: 'no ritmo', many: 'no ritmo', tone: 'positive' as const },
    { n: count('AHEAD'), one: 'adiantada', many: 'adiantadas', tone: 'positive' as const },
  ].filter((c) => c.n > 0);
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h2 className="font-rounded text-xl font-semibold">Metas de 2027</h2>
        <p className="text-sm text-content-secondary">
          Hoje é {dayLong.format(utc(r.today))}: {yearPct}% do ano passou. Da mais atrasada para a mais adiantada.
        </p>
        {counts.length > 0 && (
          <div className="flex flex-wrap gap-2">{counts.map((c) => <Badge key={c.one} tone={c.tone}>{c.n} {c.n === 1 ? c.one : c.many}</Badge>)}</div>
        )}
      </div>
      {r.goals.length === 0 ? <EmptyState title="Nenhuma meta ainda" /> : r.goals.map((g) => <GoalItem key={g.id} g={g} today={r.today} />)}
    </div>
  );
}
