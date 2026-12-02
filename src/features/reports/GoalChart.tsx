import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { formatCompact } from '../../lib/money';
import { useHidden } from '../../lib/privacy';
import { formatNum } from '../body/format';
import { dayMonth } from '../training/logic';
import type { GoalReport } from './api';

const ms = (d: string) => Date.parse(`${d}T00:00:00Z`);
const shortMonth = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });
const tick = (t: number) => shortMonth.format(new Date(t)).replace('.', '');
const isMoney = (unit: string) => unit === 'BRL' || unit === 'sats';

/** Real line vs the dashed ideal line up to the deadline, plus the dotted projection from today. */
export function GoalChart({ goal, today }: { goal: GoalReport; today: string }) {
  const hidden = useHidden();
  const toPts = (pts: { date: string; value: number }[]) => pts.map((p) => ({ t: ms(p.date), v: p.value }));
  const p = goal.projection;
  const last = goal.real.at(-1);
  const proj = p && last && (p.kind === 'ARRIVES' || p.kind === 'SHORT' || p.kind === 'NO_PROGRESS')
    ? toPts([last, { date: p.arrival ?? goal.deadline, value: p.valueAtDeadline }]) : [];
  const yTick = (v: number) => (isMoney(goal.unit) ? formatCompact(v) : formatNum(v));
  return (
    <figure aria-label={`Progresso de ${goal.title}: real, ideal até ${dayMonth(goal.deadline)} e projeção`} className="space-y-2">
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart key={String(hidden)} margin={{ left: -8, right: 8, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
            <XAxis dataKey="t" type="number" scale="time" domain={[ms(goal.startDate), ms(goal.deadline)]} tickFormatter={tick} fontSize={11} tickLine={false} allowDuplicatedCategory={false} />
            <YAxis dataKey="v" fontSize={11} tickFormatter={yTick} width={44} domain={['auto', 'auto']} />
            <ReferenceLine x={ms(today)} stroke="rgb(var(--content-tertiary))" strokeDasharray="2 2" label={{ value: 'hoje', fontSize: 10, position: 'insideTopRight', fill: 'rgb(var(--content-tertiary))' }} />
            <Line data={toPts(goal.ideal)} dataKey="v" stroke="rgb(var(--content-tertiary))" strokeDasharray="6 4" dot={false} isAnimationActive={false} />
            <Line data={proj} dataKey="v" stroke="rgb(var(--brand))" strokeOpacity={0.5} strokeDasharray="2 3" dot={false} isAnimationActive={false} />
            <Line data={toPts(goal.real)} dataKey="v" stroke="rgb(var(--brand))" strokeWidth={2.5} dot={{ r: 2.5 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-content-tertiary">
        <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 bg-brand" />Real</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-4 border-t-2 border-dashed border-content-tertiary" />Ideal até {dayMonth(goal.deadline)}</span>
        {proj.length > 0 && <span className="inline-flex items-center gap-1.5"><span className="w-4 border-t-2 border-dotted border-brand/50" />Projeção</span>}
      </figcaption>
    </figure>
  );
}
