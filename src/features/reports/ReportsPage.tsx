import { lazy, Suspense, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, EmptyState, ErrorState, IconButton, Skeleton } from '../../components/ui';
import { todayLocal } from '../../lib/dates';
import { formatBRL } from '../../lib/money';
import { monthTitle, shiftMonth } from '../transactions/logic';
import { useMonthlyReport } from './api';

const ReportsChart = lazy(() => import('./ReportsChart').then((m) => ({ default: m.ReportsChart })));

/** Monthly report: everything is computed by GET /reports/monthly (transfers, reserves and invoice payments stay out). */
export default function ReportsPage() {
  const [month, setMonth] = useState(todayLocal().slice(0, 7));
  const q = useMonthlyReport(month);
  const r = q.data;
  const tiles = r ? [
    { label: 'Receitas', value: r.income, tone: 'text-positive' },
    { label: 'Despesas', value: r.expenses, tone: 'text-negative' },
    { label: 'Saldo', value: r.balance, tone: Number(r.balance) < 0 ? 'text-negative' : '' },
  ] : [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Relatórios</h1>
      <div className="flex items-center justify-between rounded-2xl bg-surface-sunken p-1">
        <IconButton icon={ChevronLeft} label="Mês anterior" onClick={() => setMonth(shiftMonth(month, -1))} />
        <span className="font-semibold" aria-live="polite">{monthTitle(month)}</span>
        <IconButton icon={ChevronRight} label="Próximo mês" onClick={() => setMonth(shiftMonth(month, 1))} />
      </div>

      {q.isError && !r ? <ErrorState title="Não deu para carregar o relatório" onRetry={() => q.refetch()} retryLabel="Tentar de novo" />
        : !r ? <Skeleton className="h-64" /> : <>
          <section aria-label="Resumo do mês" className="grid grid-cols-3 gap-2">
            {tiles.map((t) => (
              <div key={t.label} className="min-w-0 rounded-2xl bg-surface-elevated p-3 shadow-sm ring-1 ring-line-subtle">
                <p className="text-xs font-semibold text-content-secondary">{t.label}</p>
                <p className={`truncate text-sm font-bold tabular-nums sm:text-lg ${t.tone}`}>{formatBRL(t.value)}</p>
              </div>
            ))}
          </section>

          <Card className="space-y-3">
            <p className="text-sm font-semibold text-content-secondary">Gastos por categoria</p>
            {r.byCategory.length === 0 ? <EmptyState title="Nenhum gasto neste mês" /> : (
              <ul className="space-y-3">
                {r.byCategory.map((c) => (
                  <li key={c.categoryId ?? 'none'} className="space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: c.color }} aria-hidden />
                      <span className="min-w-0 flex-1 truncate">{c.name}</span>
                      <span className="tabular-nums text-content-secondary">{Math.round(c.pct * 100)}%</span>
                      <span className="font-semibold tabular-nums">{formatBRL(c.amount)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-sunken" aria-hidden>
                      <div className="h-2 rounded-full" style={{ width: `${Math.min(100, c.pct * 100)}%`, backgroundColor: c.color }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="space-y-2">
            <p className="text-sm font-semibold text-content-secondary">Últimos 6 meses</p>
            <Suspense fallback={<Skeleton className="h-56" />}><ReportsChart evolution={r.evolution} /></Suspense>
          </Card>
        </>}
    </div>
  );
}
