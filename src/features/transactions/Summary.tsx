import { Flame } from 'lucide-react';
import type { SummaryDto } from '../../api/types';
import { formatBRL } from '../../lib/money';
import { savingsText, streakText } from './logic';

const CARDS = [
  { key: 'income', label: 'Receitas', tone: 'text-positive' },
  { key: 'expense', label: 'Despesas', tone: 'text-negative' },
  { key: 'reserved', label: 'Guardado', tone: 'text-gold' },
  { key: 'net', label: 'Sobra', tone: '' },
] as const;

export function Summary({ s }: { s: SummaryDto }) {
  const saved = savingsText(s.savingsRate);
  return (
    <section aria-label="Resumo do mês" className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {CARDS.map(({ key, label, tone }) => (
          <div key={key} className="rounded-2xl bg-surface-elevated p-3 shadow-sm ring-1 ring-line-subtle">
            <p className="text-xs font-semibold text-content-secondary">{label}</p>
            <p className={`truncate text-lg font-bold tabular-nums ${key === 'net' && Number(s.net) < 0 ? 'text-negative' : tone}`}>{formatBRL(s[key])}</p>
          </div>
        ))}
      </div>
      {(saved || s.positiveMonthsStreak > 0) && (
        <div className="flex flex-wrap items-center gap-2">
          {saved && <p className="text-sm font-semibold text-gold">{saved}</p>}
          {s.positiveMonthsStreak > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-positive-soft px-2.5 py-1 text-xs font-bold text-positive">
              <Flame className="h-3.5 w-3.5" aria-hidden />{streakText(s.positiveMonthsStreak)}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
