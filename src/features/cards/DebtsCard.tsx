import { Link } from 'react-router-dom';
import { PartyPopper } from 'lucide-react';
import { Card, Skeleton } from '../../components/ui';
import { formatBRL } from '../../lib/money';
import { formatDay } from '../body/format';
import { useDebts } from './api';

/** Painel: total owed on cards and each card's next due; a small celebration when it is zero. */
export function DebtsCard() {
  const debts = useDebts();
  if (debts.isError) return null;
  if (!debts.data) return <Skeleton className="h-24" />;
  const { total, cards } = debts.data;

  if (Number(total) <= 0) {
    return (
      <Card className="flex items-center gap-3 bg-positive-soft">
        <PartyPopper className="h-8 w-8 shrink-0 text-positive motion-safe:animate-[bounce_1s_ease-in-out_2]" aria-hidden />
        <div>
          <p className="font-semibold text-positive">Sem dívidas</p>
          <p className="text-sm text-content-secondary">Nenhuma fatura em aberto. Continue assim!</p>
        </div>
      </Card>
    );
  }
  return (
    <Link to="/movimentacoes" className="block">
      <Card interactive className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-content-secondary">Dívidas</p>
          <p className="font-rounded text-2xl font-bold text-negative tabular-nums">{formatBRL(total)}</p>
        </div>
        <ul className="space-y-1">
          {cards.map((d) => (
            <li key={d.cardId} className="flex justify-between gap-3 text-sm">
              <span className="truncate">{d.name}</span>
              <span className="shrink-0 text-content-secondary tabular-nums">
                {d.nextDue ? `${formatBRL(d.nextDue.amount)} em ${formatDay(d.nextDue.date).slice(0, 5)}` : formatBRL(d.currentDebt)}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </Link>
  );
}
