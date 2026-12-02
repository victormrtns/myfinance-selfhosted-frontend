import { useState } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { SegmentedControl } from '../../components/ui';
import type { BodySummary } from './types';
import { formatNum } from './format';
import { inRange, movingAverage, paceSegment, rangeWindow, ts, xTicks, yAxis, type Range } from './chart';

const label = (t: number) => new Date(t).toLocaleDateString('pt-BR', { timeZone: 'UTC', day: '2-digit', month: '2-digit' });
const RANGES = [{ value: '30d' as const, label: '30 dias' }, { value: '90d' as const, label: '3 meses' }, { value: 'goal' as const, label: 'Até a meta' }];

type Row = { t: number; real?: number; checkIn?: boolean; fasting?: boolean | null; ma?: number };

// Weigh-ins: small filled dot. Nutritionist check-ins: larger gold ring.
type DotProps = { cx?: number; cy?: number; index?: number; payload?: Row };
const Dot = ({ cx, cy, index, payload }: DotProps) =>
  cx == null || cy == null || payload?.real == null ? <g key={index} /> : payload.checkIn
    ? <circle key={index} cx={cx} cy={cy} r={5} fill="rgb(var(--bg-elevated))" stroke="rgb(var(--gold))" strokeWidth={3} />
    : <circle key={index} cx={cx} cy={cy} r={3} fill="rgb(var(--brand))" />;

const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: Row }[] }) => {
  const r = payload?.[0]?.payload;
  if (!active || r?.real == null) return null;
  return (
    <div className="rounded-md border border-line bg-surface-elevated px-2 py-1 text-xs shadow-floating">
      <p className="text-content-secondary">{label(r.t)}</p>
      <p className="font-semibold tabular-nums">{formatNum(r.real)} kg</p>
      {(r.checkIn || r.fasting) && <p className="text-content-tertiary">{r.checkIn ? 'consulta' : 'em jejum'}</p>}
    </div>
  );
};

const Key = ({ swatch, children }: { swatch: string; children: string }) => (
  <span className="inline-flex items-center gap-1.5"><span className={swatch} />{children}</span>
);

export function WeightChart({ summary }: { summary: BodySummary }) {
  const [range, setRange] = useState<Range>('30d');
  const { goal, history } = summary;
  const goalPt = { t: ts(goal.deadline), kg: goal.targetKg };
  const first = history[0] ? ts(history[0].date) : Date.now();
  const start = summary.expected[0] ? { t: ts(summary.expected[0].date), kg: summary.expected[0].weightKg } : { t: first, kg: history[0]?.weightKg ?? goal.targetKg };
  const today = ts(new Date().toLocaleDateString('en-CA')); // local YYYY-MM-DD
  const win = rangeWindow(range, today, first, goalPt.t);

  const byT = new Map<number, Row>();
  for (const h of history) byT.set(ts(h.date), { t: ts(h.date), real: h.weightKg, checkIn: h.source === 'CHECK_IN', fasting: h.fasting });
  for (const m of movingAverage(history)) byT.set(m.t, { ...byT.get(m.t)!, ma: m.kg });
  const data = inRange([...byT.values()], win).sort((a, b) => a.t - b.t);

  const values = data.flatMap((r) => [r.real, r.ma]).filter((v): v is number => v != null);
  if (range === 'goal') values.push(goal.targetKg);
  const y = yAxis(values.length ? values : [history[history.length - 1]?.weightKg ?? goal.targetKg]);
  const pace = paceSegment(start, goalPt, win);

  return (
    <figure aria-label="Gráfico de peso: pesagens, consultas, média de 7 dias e ritmo esperado até a meta" className="space-y-2">
      <SegmentedControl options={RANGES} value={range} onChange={setRange} label="Período do gráfico" size="sm" />
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: -16, right: 24, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
            <XAxis dataKey="t" type="number" scale="time" domain={win} ticks={xTicks(win)} tickFormatter={label} fontSize={12} allowDataOverflow />
            <YAxis domain={y.domain} ticks={y.ticks} interval={0} fontSize={12} tickFormatter={(v: number) => formatNum(v)} allowDataOverflow />
            <Tooltip content={<Tip />} />
            {pace && <ReferenceLine segment={pace} stroke="rgb(var(--content-tertiary))" strokeDasharray="6 6" ifOverflow="hidden" />}
            <ReferenceLine y={goal.targetKg} stroke="rgb(var(--gold))" label={{ value: `meta ${formatNum(goal.targetKg)} kg`, position: 'insideBottomRight', fontSize: 11, fill: 'rgb(var(--gold-text))' }} />
            <Line dataKey="ma" stroke="rgb(var(--brand))" strokeOpacity={0.4} strokeWidth={2} dot={false} connectNulls isAnimationActive={false} />
            <Line dataKey="real" stroke="rgb(var(--brand))" strokeWidth={2} connectNulls dot={Dot} activeDot={{ r: 5 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-content-tertiary">
        <Key swatch="h-2 w-2 rounded-full bg-brand">Pesagem</Key>
        <Key swatch="h-2.5 w-2.5 rounded-full border-2 border-gold">Consulta</Key>
        <Key swatch="h-0.5 w-4 bg-brand/40">Média 7 dias</Key>
        <Key swatch="h-0 w-4 border-t-2 border-dashed border-content-tertiary">Ritmo esperado</Key>
      </figcaption>
    </figure>
  );
}
