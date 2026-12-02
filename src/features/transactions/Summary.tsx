import { Flame } from 'lucide-react';
import type { SummaryDto } from '../../api/types';
import { Badge, Card } from '../../components/ui';
import { formatBRL } from '../../lib/money';
import { savingsText, streakText } from './logic';

const CARDS = [
  { key: 'income', label: 'Receitas', tone: 'text-positive' },
  { key: 'expense', label: 'Despesas', tone: 'text-negative' },
  { key: 'reserved', label: 'Guardado', tone: 'text-gold-text' },
  { key: 'net', label: 'Sobra', tone: '' },
] as const;

export function Summary({ s }: { s: SummaryDto }) {
  const saved = savingsText(s.savingsRate);
  return (
    <section aria-label="Resumo do mês" className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {CARDS.map(({ key, label, tone }) => (
          <Card key={key} padding="sm">
            <p className="text-xs font-semibold text-content-secondary">{label}</p>
            <p className={`truncate font-rounded text-lg font-bold tabular-nums ${key === 'net' && Number(s.net) < 0 ? 'text-negative' : tone}`}>{formatBRL(s[key])}</p>
          </Card>
        ))}
      </div>
      {(saved || s.positiveMonthsStreak > 0) && (
        <div className="flex flex-wrap items-center gap-2">
          {saved && <p className="text-sm font-semibold text-gold-text">{saved}</p>}
          {s.positiveMonthsStreak > 0 && (
            <Badge tone="positive" icon={Flame}>{streakText(s.positiveMonthsStreak)}</Badge>
          )}
        </div>
      )}
    </section>
  );
}
