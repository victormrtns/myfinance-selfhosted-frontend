import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatNum } from '../body/format';
import type { ProgressWeek } from './api';
import { dayMonth } from './logic';

const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: ProgressWeek }[] }) => {
  const w = payload?.[0]?.payload;
  if (!active || !w) return null;
  return (
    <div className="rounded-md border border-line bg-surface-elevated px-2 py-1 text-xs shadow-floating">
      <p className="text-content-secondary">Semana de {dayMonth(w.start)}</p>
      <p className="tabular-nums">Jiu {w.jiu} · Academia {w.gym}</p>
      <p className="tabular-nums">Peso {w.weightKg === null ? '—' : `${formatNum(w.weightKg)} kg`}</p>
      <p className="tabular-nums">Dieta {w.dietPct === null ? '—' : `${w.dietPct}%`}</p>
    </div>
  );
};

/** Stacked jiu/gym bars per week, weight line on the right axis, diet % as thin dashed dots (hidden 0–100 axis). */
export function ProgressChart({ weeks }: { weeks: ProgressWeek[] }) {
  return (
    <figure aria-label="Treinos, peso e dieta por semana" className="space-y-2">
      <div className="h-60">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={weeks} margin={{ left: -16, right: -8, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
            <XAxis dataKey="start" tickFormatter={dayMonth} fontSize={10} tickLine={false} interval="preserveStartEnd" minTickGap={8} />
            <YAxis yAxisId="n" fontSize={11} allowDecimals={false} width={36} />
            <YAxis yAxisId="kg" orientation="right" fontSize={11} width={40} domain={['dataMin - 1', 'dataMax + 1']} tickFormatter={(v: number) => formatNum(v)} />
            <YAxis yAxisId="pct" hide domain={[0, 100]} />
            <Tooltip content={<Tip />} cursor={{ fill: 'rgb(var(--border) / 0.3)' }} />
            <Bar yAxisId="n" dataKey="jiu" stackId="t" fill="rgb(var(--brand))" isAnimationActive={false} />
            <Bar yAxisId="n" dataKey="gym" stackId="t" fill="rgb(var(--gold))" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            <Line yAxisId="kg" dataKey="weightKg" stroke="rgb(var(--content))" strokeWidth={2} dot={{ r: 2 }} connectNulls isAnimationActive={false} />
            <Line yAxisId="pct" dataKey="dietPct" stroke="rgb(var(--positive))" strokeWidth={1} strokeDasharray="3 3" dot={{ r: 2 }} connectNulls isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-content-tertiary">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-brand" />Jiu</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-gold" />Academia</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-3 bg-content" />Peso (kg, à direita)</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-3 border-t border-dashed border-positive" />Dieta no alvo (%)</span>
      </figcaption>
    </figure>
  );
}
