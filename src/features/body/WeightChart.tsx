import { CartesianGrid, Line, LineChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { BodySummary } from './types';
import { formatNum } from './format';

const ts = (d: string) => Date.parse(`${d}T00:00:00Z`);
const label = (t: number) => new Date(t).toLocaleDateString('pt-BR', { timeZone: 'UTC', day: '2-digit', month: '2-digit' });

// Weigh-ins: small brand dot. Nutritionist check-ins: larger gold-ringed dot.
type DotProps = { cx?: number; cy?: number; index?: number; payload?: { real?: number; checkIn?: boolean } };
const Dot = ({ cx, cy, index, payload }: DotProps) =>
  cx == null || cy == null || payload?.real == null ? <g key={index} /> : payload.checkIn
    ? <circle key={index} cx={cx} cy={cy} r={5} fill="rgb(var(--bg-elevated))" stroke="rgb(var(--gold))" strokeWidth={3} />
    : <circle key={index} cx={cx} cy={cy} r={3} fill="rgb(var(--brand))" />;

export function WeightChart({ summary }: { summary: BodySummary }) {
  const { goal } = summary;
  const byDate = new Map<number, { t: number; real?: number; meta?: number; checkIn?: boolean }>();
  for (const h of summary.history) byDate.set(ts(h.date), { t: ts(h.date), real: h.weightKg, checkIn: h.source === 'CHECK_IN' });
  for (const e of summary.expected) byDate.set(ts(e.date), { ...byDate.get(ts(e.date)), t: ts(e.date), meta: e.weightKg });
  // Make sure the goal is on the x axis so the gold dot always has a place.
  byDate.set(ts(goal.deadline), { ...byDate.get(ts(goal.deadline)), t: ts(goal.deadline), meta: goal.targetKg });
  const data = [...byDate.values()].sort((a, b) => a.t - b.t);
  return (
    <figure aria-label="Gráfico de peso: pesagens, consultas e linha esperada até a meta" className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
          <XAxis dataKey="t" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={label} fontSize={12} />
          <YAxis domain={['dataMin - 1', 'dataMax + 1']} fontSize={12} tickFormatter={(v: number) => formatNum(v)} />
          <Tooltip labelFormatter={(d) => label(Number(d))} formatter={(v) => `${formatNum(Number(v))} kg`} />
          <Line dataKey="meta" name="Esperado" stroke="rgb(var(--content-tertiary))" strokeDasharray="6 6" dot={false} connectNulls />
          <Line dataKey="real" name="Peso" stroke="rgb(var(--brand))" strokeWidth={3} connectNulls dot={Dot} />
          <ReferenceDot x={ts(goal.deadline)} y={goal.targetKg} r={6} fill="rgb(var(--gold))" stroke="none" />
        </LineChart>
      </ResponsiveContainer>
      <figcaption className="mt-1 flex gap-4 text-xs text-content-tertiary">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand" />Pesagem</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border-2 border-gold" />Consulta</span>
      </figcaption>
    </figure>
  );
}
