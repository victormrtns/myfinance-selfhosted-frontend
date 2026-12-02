import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatBRL } from '../../lib/money';
import type { ReportTotals } from './api';

const short = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });
const label = (m: string) => short.format(new Date(`${m}-01T00:00:00Z`)).replace('.', '');
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });

type Row = { month: string; income: number; expenses: number; balance: number };
const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: Row }[] }) => {
  const r = payload?.[0]?.payload;
  if (!active || !r) return null;
  return (
    <div className="rounded-md border border-border bg-surface-elevated px-2 py-1 text-xs shadow-sm">
      <p className="text-content-secondary">{label(r.month)} {r.month.slice(0, 4)}</p>
      <p className="tabular-nums text-positive">Receitas {formatBRL(r.income)}</p>
      <p className="tabular-nums text-negative">Despesas {formatBRL(r.expenses)}</p>
      <p className="font-semibold tabular-nums">Saldo {formatBRL(r.balance)}</p>
    </div>
  );
};

/** Income and expense bars side by side for the 6 months ending at the chosen one. */
export function ReportsChart({ evolution }: { evolution: ReportTotals[] }) {
  const data: Row[] = evolution.map((e) => ({ month: e.month, income: Number(e.income), expenses: Number(e.expenses), balance: Number(e.balance) }));
  return (
    <figure aria-label="Receitas e despesas dos últimos 6 meses" className="space-y-2">
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: -8, right: 8, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
            <XAxis dataKey="month" tickFormatter={label} fontSize={11} interval={0} tickLine={false} />
            <YAxis fontSize={11} tickFormatter={(v: number) => compact.format(v)} width={44} />
            <Tooltip content={<Tip />} cursor={{ fill: 'rgb(var(--border) / 0.3)' }} />
            <Bar dataKey="income" fill="rgb(var(--positive))" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="expenses" fill="rgb(var(--negative))" radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-content-tertiary">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-positive" />Receitas</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-negative" />Despesas</span>
      </figcaption>
    </figure>
  );
}
