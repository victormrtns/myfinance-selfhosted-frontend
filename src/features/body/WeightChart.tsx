import { CartesianGrid, Line, LineChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { BodySummary } from '../../api/types';
import { formatNum } from './format';

const label = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('pt-BR', { timeZone: 'UTC', month: 'short', year: '2-digit' });

export function WeightChart({ summary }: { summary: BodySummary }) {
  const { goal } = summary;
  const byDate = new Map<string, { date: string; real?: number; meta?: number }>();
  for (const h of summary.history) byDate.set(h.date, { date: h.date, real: h.weightKg });
  for (const e of summary.expected) byDate.set(e.date, { ...byDate.get(e.date), date: e.date, meta: e.weightKg });
  // Make sure the goal is on the x axis so the gold dot always has a place.
  byDate.set(goal.deadline, { ...byDate.get(goal.deadline), date: goal.deadline, meta: goal.targetKg });
  const data = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  return (
    <figure aria-label="Gráfico de peso: real e linha esperada até a meta" className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
          <XAxis dataKey="date" tickFormatter={label} fontSize={12} />
          <YAxis domain={['dataMin - 1', 'dataMax + 1']} fontSize={12} tickFormatter={(v: number) => formatNum(v)} />
          <Tooltip labelFormatter={(d) => label(String(d))} formatter={(v) => `${formatNum(Number(v))} kg`} />
          <Line dataKey="meta" name="Esperado" stroke="rgb(var(--content-tertiary))" strokeDasharray="6 6" dot={false} connectNulls />
          <Line dataKey="real" name="Peso" stroke="rgb(var(--brand))" strokeWidth={3} connectNulls />
          <ReferenceDot x={goal.deadline} y={goal.targetKg} r={6} fill="rgb(var(--gold))" stroke="none" />
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
}
