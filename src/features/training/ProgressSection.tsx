import { lazy, Suspense } from 'react';
import { Card, EmptyState, ErrorState, SectionHeader, Skeleton } from '../../components/ui';
import { formatNum } from '../body/format';
import { monthLabel } from '../goals/format';
import { useTrainingProgress } from './api';
import { dayMonth, diff, signed, toneOf } from './logic';

const ProgressChart = lazy(() => import('./ProgressChart').then((m) => ({ default: m.ProgressChart })));
const TONE = { good: 'text-positive', bad: 'text-negative', neutral: 'text-content-secondary' } as const;

/** Big value = this month; small line = change vs last month (or last month's value for weight). */
function Tile({ label, value, sub, tone = 'neutral' }: { label: string; value: string; sub: string; tone?: keyof typeof TONE }) {
  return (
    <Card padding="sm" className="space-y-1">
      <p className="text-xs font-semibold uppercase tracking-wide text-content-tertiary">{label}</p>
      <p className="font-rounded text-xl font-bold tabular-nums">{value}</p>
      <p className={`text-xs tabular-nums ${TONE[tone]}`}>{sub}</p>
    </Card>
  );
}

const pct = (n: number | null) => (n === null ? '—' : `${n}%`);
const kg = (n: number | null) => (n === null ? '—' : `${signed(n)} kg`);
const vs = (d: string | null, unit = '') => (d === null ? 'sem comparação' : `${d}${unit} vs mês passado`);

export function ProgressSection() {
  const q = useTrainingProgress();
  if (q.isError && !q.data) return <ErrorState title="Não deu para carregar o progresso" onRetry={() => q.refetch()} retryLabel="Tentar de novo" />;
  if (!q.data) return <Skeleton className="h-96" />;
  const { month: m, prevMonth: p, summary: s, goodWeeks: g, records: r, weeks } = q.data;
  const dTrain = m.trainings - p.trainings, dMin = m.minutes - p.minutes, dDiet = diff(m.dietPct, p.dietPct);

  return (
    <div className="space-y-4">
      <div>
        <SectionHeader title={`${monthLabel(m.month)} vs ${monthLabel(p.month)}`} />
        <div className="grid grid-cols-2 gap-3">
          <Tile label="Treinos" value={String(m.trainings)} sub={vs(signed(dTrain))} tone={toneOf(dTrain)} />
          <Tile label="Minutos" value={String(m.minutes)} sub={vs(signed(dMin))} tone={toneOf(dMin)} />
          <Tile label="Dieta no alvo" value={pct(m.dietPct)} sub={vs(signed(dDiet), ' p.p.')} tone={toneOf(dDiet)} />
          <Tile label="Peso no mês" value={kg(m.weightChangeKg)} sub={`mês passado ${kg(p.weightChangeKg)}`} tone={toneOf(m.weightChangeKg, true)} />
        </div>
      </div>

      <Card className="space-y-2">
        <SectionHeader title="Últimas 12 semanas" />
        {weeks.every((w) => !w.jiu && !w.gym && w.weightKg === null && w.dietPct === null)
          ? <EmptyState title="Ainda sem dados" description="Registre treinos, pesagens e refeições para ver o progresso." />
          : <Suspense fallback={<Skeleton className="h-60" />}><ProgressChart weeks={weeks} /></Suspense>}
      </Card>

      <Card className="space-y-2 text-sm">
        <SectionHeader title={`Desde ${dayMonth(s.since)}/${s.since.slice(0, 4)}`} />
        <ul className="space-y-1">
          <li>Peso: {s.kgLost === null ? '—' : s.kgLost >= 0
            ? <span className="font-semibold text-positive">{formatNum(s.kgLost)} kg a menos</span>
            : <span className="font-semibold text-negative">{formatNum(-s.kgLost)} kg a mais</span>}</li>
          <li>Treinos: <span className="font-semibold">{s.trainings}</span></li>
          <li>Dieta no alvo: <span className="font-semibold">{pct(s.dietPct)}</span> dos dias</li>
          <li>Gordura: {s.fatPct === null ? '—' : <span className="font-semibold">{formatNum(s.fatPct)}%</span>}
            {s.fatChangePct !== null && <span className={`ml-1 ${TONE[toneOf(s.fatChangePct, true)]}`}>({signed(s.fatChangePct)} p.p.)</span>}</li>
        </ul>
        {g && (
          <p className="rounded-lg bg-surface-sunken p-2 text-content-secondary">
            Nas semanas com 3+ treinos e dieta ≥ 80% você variou <strong className="text-content">{signed(g.goodAvgKg)} kg/semana</strong>;
            {' '}nas outras, <strong className="text-content">{signed(g.otherAvgKg)} kg/semana</strong>.
          </p>
        )}
      </Card>

      {(r.week || r.month) && (
        <Card className="space-y-1 text-sm">
          <SectionHeader title="Recordes" />
          {r.week && <p>Melhor semana: <span className="font-semibold">{r.week.trainings} treinos</span> (semana de {dayMonth(r.week.start)}/{r.week.start.slice(0, 4)})</p>}
          {r.month && <p>Melhor mês: <span className="font-semibold">{r.month.trainings} treinos</span> ({monthLabel(r.month.month)} {r.month.month.slice(0, 4)})</p>}
        </Card>
      )}
    </div>
  );
}
