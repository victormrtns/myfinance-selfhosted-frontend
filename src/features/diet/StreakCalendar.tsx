import type { DayStatus } from '../../api/types';
import { statusLabel } from './nutrition';

const COLOR: Record<DayStatus, string> = {
  IN: 'bg-positive text-surface-elevated', // white in light, near-black in dark: both pass on positive
  OUT: 'bg-negative-soft text-negative-on-soft',
  IN_PROGRESS: 'bg-gold text-gray-900',
  NO_TARGET: 'bg-surface-sunken text-content-secondary',
  FUTURE: 'bg-surface-sunken text-content-tertiary opacity-50',
};

export function StreakCalendar({ days, compact }: { days: { date: string; status: DayStatus }[]; compact?: boolean }) {
  return (
    <ul className={`grid grid-cols-7 ${compact ? 'gap-1' : 'gap-1.5'}`} aria-label="Dias do mês na dieta">
      {days.map((d) => (
        <li key={d.date} className={`flex ${compact ? 'h-6' : 'h-8'} items-center justify-center rounded-md text-xs font-medium ${COLOR[d.status]}`}
          title={statusLabel(d.status) || undefined}>
          <span className="sr-only">{d.date}: {statusLabel(d.status) || 'futuro'}</span>
          <span aria-hidden>{Number(d.date.slice(8))}</span>
        </li>
      ))}
    </ul>
  );
}
