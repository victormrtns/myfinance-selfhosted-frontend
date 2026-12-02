import { Link } from 'react-router-dom';
import { ChevronRight, PiggyBank } from 'lucide-react';
import { Card } from '../../components/ui';
import { formatBRL } from '../../lib/money';
import { useContributions } from './api';
import { STATUS_COLOR, statusText } from './logic';

/** Panel summary: this month's contribution vs the minimum. */
export function ContributionsCard() {
  const { data } = useContributions();
  return (
    <Link to="/reservas/aportes" className="block">
      <Card interactive className="flex items-center gap-3">
        <PiggyBank className="h-8 w-8 shrink-0 text-brand" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-content-secondary">Aporte do mês</p>
          <p className="font-rounded text-xl font-bold tabular-nums">{data ? formatBRL(data.current.total) : '…'}</p>
          {data && <p className={`truncate text-sm ${STATUS_COLOR[data.current.status]}`}>{statusText(data.current)}</p>}
        </div>
        <ChevronRight className="h-5 w-5 text-content-tertiary" aria-hidden />
      </Card>
    </Link>
  );
}
