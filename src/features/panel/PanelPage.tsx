import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { BrandCard, Card, Skeleton } from '../../components/ui';
import { todayLocal } from '../../lib/dates';
import { useDietDay, useDietStreak } from '../diet/api';
import { StreakCalendar } from '../diet/StreakCalendar';
import { useBodySummary } from '../body/api';
import { formatKg, formatNum, formatPace } from '../body/format';

const SPAIN = '2027-10-01';
const daysUntil = (iso: string, today: string) => Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);

export default function PanelPage() {
  const today = todayLocal();
  const day = useDietDay(today);
  const streak = useDietStreak();
  const body = useBodySummary();

  return (
    <div className="space-y-4">
      <BrandCard className="space-y-1">
        <p className="text-sm opacity-90">Faltam para a Espanha</p>
        <p className="text-5xl font-bold tracking-tight">{daysUntil(SPAIN, today)} dias</p>
        <p className="text-sm opacity-90">1º de outubro de 2027</p>
      </BrandCard>

      <Link to="/dieta" className="block">
        <Card interactive className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-content-secondary">Dieta hoje</p>
            <p className="text-sm">{day.data ? `${formatNum(Math.round(day.data.totals.kcal))} / ${day.data.kcalTarget === null ? '—' : formatNum(day.data.kcalTarget)} kcal` : '…'}</p>
          </div>
          {streak.data ? (
            <>
              <div className="flex items-center gap-3">
                <Flame className="h-8 w-8 text-gold" aria-hidden />
                <p className="text-2xl font-bold">{streak.data.current} {streak.data.current === 1 ? 'dia' : 'dias'} <span className="text-sm font-normal text-content-secondary">recorde {streak.data.record}</span></p>
              </div>
              <StreakCalendar days={streak.data.days} compact />
            </>
          ) : <Skeleton className="h-24" />}
        </Card>
      </Link>

      <Link to="/corpo" className="block">
        <Card interactive className="space-y-1">
          <p className="text-sm font-semibold text-content-secondary">Peso · meta 77 kg em maio</p>
          <p className="text-3xl font-bold">{formatKg(body.data?.latest?.weightKg ?? null)}</p>
          <p className="text-sm">{body.data?.remainingKg != null ? `Faltam ${formatKg(body.data.remainingKg)} · ` : ''}{formatPace(body.data?.monthlyPaceKg ?? null)}</p>
        </Card>
      </Link>
    </div>
  );
}
