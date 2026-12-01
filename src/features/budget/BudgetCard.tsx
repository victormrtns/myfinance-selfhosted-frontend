import { Link } from 'react-router-dom';
import { ChevronRight, Wallet } from 'lucide-react';
import { Card } from '../../components/ui';
import { formatBRL } from '../../lib/money';
import { useBudget } from './api';
import { Bar, useBudgetCelebration } from './BudgetView';
import { STATUS, alerts } from './logic';

/** Panel summary of this month's budget; opens the Orçamento tab. */
export function BudgetCard({ month }: { month: string }) {
  const { data: b } = useBudget(month);
  useBudgetCelebration(b);
  if (!b) return null;
  const hasBudget = b.limit !== null || b.lines.some((l) => l.amount);
  const { near, over } = alerts(b);
  const notes = [over && `${over} estourada${over > 1 ? 's' : ''}`, near && `${near} perto do limite`].filter(Boolean).join(' · ');
  return (
    <Link to="/movimentacoes/orcamento" className="block">
      <Card interactive className="space-y-2">
        <div className="flex items-center gap-3">
          <Wallet className="h-6 w-6 shrink-0 text-brand" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-content-secondary">Orçamento do mês</p>
            {hasBudget ? (
              <p className="font-rounded text-lg font-bold tabular-nums">
                {formatBRL(b.spent)}{b.limit && <span className="text-sm font-normal text-content-secondary"> de {formatBRL(b.limit)}</span>}
              </p>
            ) : <p className="text-sm">Defina um teto e limites por categoria</p>}
          </div>
          <ChevronRight className="h-5 w-5 text-content-tertiary" aria-hidden />
        </div>
        {b.limit && <Bar pct={b.pct} status={b.status} label="Teto do mês" />}
        {(notes || b.status) && hasBudget && (
          <p className={`text-xs ${over ? STATUS.OVER.text : near ? STATUS.NEAR.text : 'text-content-secondary'}`}>
            {notes || (b.status && STATUS[b.status].label)}{b.budgetStreak > 0 ? ` · ${b.budgetStreak} ${b.budgetStreak === 1 ? 'mês' : 'meses'} no azul` : ''}
          </p>
        )}
      </Card>
    </Link>
  );
}
