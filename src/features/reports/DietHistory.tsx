import { useQuery } from '@tanstack/react-query';
import { Check, X } from 'lucide-react';
import { CartesianGrid, ComposedChart, Bar, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiFetch } from '../../api/client';
import { Card, EmptyState, ErrorState, SectionHeader, Skeleton } from '../../components/ui';
import { formatNum } from '../body/format';
import { monthLabel } from '../goals/format';
import { dayMonth } from '../training/logic';

type Week = { start: string; avgKcal: number | null; avgProtein: number | null; kcalTarget: number | null; dietPct: number | null };
type Month = { month: string; dietPct: number | null; bestStreak: number; daysOut: number };
type Pick = { start: string; dietPct: number };
export type DietHistoryDto = { weeks: Week[]; months: Month[]; best: Pick | null; worst: Pick | null };

const useDietHistory = () => useQuery({ queryKey: ['diet', 'history'], queryFn: () => apiFetch<DietHistoryDto>('/diet/history?weeks=12') });
const pct = (n: number | null) => (n === null ? '—' : `${n}%`);
const GRID = <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />;
const xAxis = <XAxis dataKey="start" tickFormatter={dayMonth} fontSize={10} tickLine={false} interval="preserveStartEnd" minTickGap={8} />;

const Tip = ({ active, payload, unit, field }: { active?: boolean; payload?: { payload: Week }[]; unit: string; field: 'avgKcal' | 'avgProtein' }) => {
  const w = payload?.[0]?.payload;
  if (!active || !w) return null;
  const target = field === 'avgKcal' ? w.kcalTarget : null;
  return (
    <div className="rounded-md border border-line bg-surface-elevated px-2 py-1 text-xs shadow-floating">
      <p className="text-content-secondary">Semana de {dayMonth(w.start)}</p>
      <p className="tabular-nums">{w[field] === null ? 'sem registros' : `${formatNum(w[field]!)} ${unit}`}</p>
      {target !== null && <p className="tabular-nums text-content-secondary">Alvo {formatNum(target)} {unit}</p>}
    </div>
  );
};

const Legend = ({ children }: { children: React.ReactNode }) => (
  <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-content-tertiary">{children}</figcaption>
);

function Highlight({ kind, pick }: { kind: 'best' | 'worst'; pick: Pick | null }) {
  const good = kind === 'best';
  const Icon = good ? Check : X;
  return (
    <Card padding="sm" className="space-y-1.5">
      <p className={`flex items-center gap-1.5 text-xs font-semibold ${good ? 'text-positive' : 'text-negative'}`}>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />{good ? 'Melhor semana' : 'Pior semana'}
      </p>
      <p className="font-rounded text-lg font-semibold">{pick ? `Semana de ${dayMonth(pick.start)}` : '—'}</p>
      <p className="text-xs tabular-nums text-content-secondary">{pick ? `${pick.dietPct}% dos dias na dieta` : 'sem dados'}</p>
    </Card>
  );
}

export default function DietHistory() {
  const q = useDietHistory();
  if (q.isError && !q.data) return <ErrorState title="Não deu para carregar a dieta" onRetry={() => q.refetch()} retryLabel="Tentar de novo" />;
  if (!q.data) return <Skeleton className="h-96" />;
  const { weeks, months, best, worst } = q.data;
  if (weeks.every((w) => w.avgKcal === null)) {
    return <EmptyState title="Sem registros de dieta" description="Registre refeições para ver a evolução das últimas 12 semanas." />;
  }
  const target = weeks.map((w) => w.kcalTarget).filter((t) => t !== null).at(-1);

  return (
    <div className="space-y-4">
      <Card className="space-y-2">
        <SectionHeader title="Calorias por semana" />
        <figure aria-label="Média diária de calorias em 12 semanas contra o alvo" className="space-y-2">
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={weeks} margin={{ left: -8, right: 8, top: 8 }}>
                {GRID}{xAxis}
                <YAxis fontSize={11} width={44} tickFormatter={(v: number) => formatNum(v)} />
                <Tooltip content={<Tip unit="kcal" field="avgKcal" />} cursor={{ fill: 'rgb(var(--border) / 0.3)' }} />
                <Bar dataKey="avgKcal" fill="rgb(var(--brand))" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                <Line dataKey="kcalTarget" stroke="rgb(var(--gold))" strokeWidth={2.5} dot={false} connectNulls isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <Legend>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-brand" />Média diária da semana</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-3 bg-gold" />Alvo{target ? ` ${formatNum(target)} kcal` : ''}</span>
          </Legend>
        </figure>
      </Card>

      <Card className="space-y-2">
        <SectionHeader title="Proteína por dia" />
        <figure aria-label="Proteína média por semana" className="space-y-2">
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={weeks} margin={{ left: -8, right: 8, top: 8 }}>
                {GRID}{xAxis}
                <YAxis fontSize={11} width={44} tickFormatter={(v: number) => `${formatNum(v)} g`} />
                <Tooltip content={<Tip unit="g" field="avgProtein" />} />
                <Line dataKey="avgProtein" stroke="rgb(var(--content))" strokeWidth={2} dot={{ r: 3 }} connectNulls isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <Legend><span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-3 bg-content" />Média da semana (g)</span></Legend>
        </figure>
      </Card>

      <Card className="space-y-2">
        <SectionHeader title="Por mês" />
        <table className="w-full text-sm tabular-nums">
          <thead className="text-xs text-content-tertiary">
            <tr><th className="py-1 text-left font-medium">Mês</th><th className="py-1 text-right font-medium">Dias na dieta</th><th className="py-1 text-right font-medium">Maior streak</th><th className="py-1 text-right font-medium">Dias fora</th></tr>
          </thead>
          <tbody>
            {months.map((m) => (
              <tr key={m.month} className="border-t border-line">
                <td className="py-2 text-left">{monthLabel(m.month)}</td>
                <td className="py-2 text-right">{pct(m.dietPct)}</td>
                <td className="py-2 text-right">{m.bestStreak} {m.bestStreak === 1 ? 'dia' : 'dias'}</td>
                <td className="py-2 text-right">{m.daysOut}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Highlight kind="best" pick={best} />
        <Highlight kind="worst" pick={worst} />
      </div>
    </div>
  );
}
