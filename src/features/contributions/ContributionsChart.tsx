import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatBRL } from '../../lib/money';
import type { ContributionSummary } from './api';

const short = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });
const label = (m: string) => short.format(new Date(`${m}-01T00:00:00Z`)).replace('.', '');
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });

type Row = { month: string; total: number };
const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: Row }[] }) => {
  const r = payload?.[0]?.payload;
  if (!active || !r) return null;
  return (
    <div className="rounded-md border border-border bg-surface-elevated px-2 py-1 text-xs shadow-sm">
      <p className="text-content-secondary">{label(r.month)} {r.month.slice(0, 4)}</p>
      <p className="font-semibold tabular-nums">{formatBRL(r.total)}</p>
    </div>
  );
};

/** 12 monthly bars; the minimum (gold) and the average (dashed). Bars at the minimum are brand, below it muted. */
export function ContributionsChart({ summary }: { summary: ContributionSummary }) {
  const min = Number(summary.min), avg = Number(summary.avg12);
  const data: Row[] = summary.months.map((m) => ({ month: m.month, total: Number(m.total) }));
  return (
    <figure aria-label={`Aportes dos últimos 12 meses, mínimo ${formatBRL(min)} e média ${formatBRL(avg)}`} className="space-y-2">
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: -8, right: 8, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
            <XAxis dataKey="month" tickFormatter={label} fontSize={11} interval={0} tickLine={false} />
            <YAxis fontSize={11} tickFormatter={(v: number) => compact.format(v)} width={44} />
            <Tooltip content={<Tip />} cursor={{ fill: 'rgb(var(--border) / 0.3)' }} />
            <Bar dataKey="total" radius={[4, 4, 0, 0]} isAnimationActive={false}>
              {data.map((r) => <Cell key={r.month} fill={r.total >= min * 0.98 ? 'rgb(var(--brand))' : 'rgb(var(--content-tertiary) / 0.5)'} />)}
            </Bar>
            <ReferenceLine y={min} stroke="rgb(var(--gold))" strokeWidth={2} ifOverflow="extendDomain" />
            <ReferenceLine y={avg} stroke="rgb(var(--content-secondary))" strokeDasharray="6 4" ifOverflow="extendDomain" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-content-tertiary">
        <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 bg-gold" />Mínimo {formatBRL(min, { cents: false })}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-0 w-4 border-t-2 border-dashed border-content-secondary" />Média {formatBRL(avg, { cents: false })}</span>
      </figcaption>
    </figure>
  );
}
