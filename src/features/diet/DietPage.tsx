import { useState } from 'react';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { Card, ErrorState, IconButton, Skeleton } from '../../components/ui';
import { MEALS, type DayStatus, type Meal } from '../../api/types';
import { addDays, formatDayLabel, todayLocal } from '../../lib/dates';
import { formatNum } from '../body/format';
import { useDietDay, useDietStreak } from './api';
import { MealSection } from './MealSection';
import { AddFoodSheet } from './AddFoodSheet';
import { StreakCalendar } from './StreakCalendar';
import { statusLabel } from './nutrition';

const CHIP: Record<DayStatus, string> = {
  IN: 'bg-positive-soft text-positive',
  OUT: 'bg-negative-soft text-negative-on-soft',
  IN_PROGRESS: 'bg-gold/20 text-content',
  NO_TARGET: 'bg-surface-sunken text-content-secondary',
  FUTURE: 'hidden',
};
const kcalFmt = (n: number) => formatNum(Math.round(n));
const monthName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString('pt-BR', { month: 'long', timeZone: 'UTC' });

export default function DietPage() {
  const today = todayLocal();
  const [date, setDate] = useState(today);
  const [adding, setAdding] = useState<Meal | null>(null);
  const day = useDietDay(date);
  const streak = useDietStreak();
  const d = day.data;
  const s = streak.data;
  const pct = d?.limitKcal ? Math.min(100, (d.totals.kcal / d.limitKcal) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <IconButton icon={ChevronLeft} label="Dia anterior" onClick={() => setDate(addDays(date, -1))} />
        <h1 className="text-xl font-bold capitalize">{formatDayLabel(date, today)}</h1>
        <IconButton icon={ChevronRight} label="Próximo dia" disabled={date >= today} onClick={() => setDate(addDays(date, 1))} />
      </div>

      {day.isError && !d ? (
        <ErrorState title="Não deu para carregar o dia" onRetry={() => day.refetch()} retryLabel="Tentar de novo" />
      ) : !d ? <Skeleton className="h-32" /> : (
        <Card className="space-y-3">
          <div className="flex items-end justify-between gap-2">
            <p className="font-rounded text-3xl font-bold leading-none tabular-nums">{kcalFmt(d.totals.kcal)}
              <span className="text-base font-normal text-content-secondary"> / {d.kcalTarget === null ? '—' : kcalFmt(d.kcalTarget)} kcal</span>
            </p>
            <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${CHIP[d.status]}`}>{statusLabel(d.status)}</span>
          </div>
          <div className="h-3 rounded-full bg-surface-sunken" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Kcal do dia">
            <div className={`h-3 rounded-full ${d.totals.kcal > (d.limitKcal ?? Infinity) ? 'bg-negative' : 'bg-brand'}`} style={{ width: `${pct}%` }} />
          </div>
          <p className="text-sm text-content-secondary">
            P {kcalFmt(d.totals.protein)} g · C {kcalFmt(d.totals.carbs)} g · G {kcalFmt(d.totals.fat)} g
            {d.limitKcal !== null
              ? ` · limite ${kcalFmt(d.limitKcal)} kcal (+${formatNum(d.marginPct)}%)`
              : ' · lance uma consulta em Corpo para ter meta'}
          </p>
        </Card>
      )}

      {d && MEALS.map((m) => (
        <MealSection key={m.id} date={date} meal={m.id} label={m.label} entries={d.meals[m.id] ?? []} onAdd={() => setAdding(m.id)} />
      ))}

      {s && (
        <>
          <div className="dark flex items-center gap-3 rounded-xl bg-gray-900 p-4 text-white">
            <Flame className="h-8 w-8 shrink-0 text-gold" aria-hidden />
            <div>
              <p className="font-rounded text-2xl font-bold leading-tight">{s.current} {s.current === 1 ? 'dia seguido' : 'dias seguidos'}</p>
              <p className="text-sm text-white/70">recorde {s.record}{s.monthPct !== null ? ` · ${s.monthPct}% de ${monthName(s.month)}` : ''}</p>
              {(() => {
                const out = s.days.filter((x) => x.status === 'OUT').length;
                const inn = s.days.filter((x) => x.status === 'IN').length;
                return inn + out > 0 && (
                  <p className="text-sm text-white/70">
                    em {monthName(s.month)}: {inn} {inn === 1 ? 'dia' : 'dias'} na dieta · <span className={out ? 'text-negative' : ''}>{out} fora</span>
                  </p>
                );
              })()}
            </div>
          </div>
          <Card><StreakCalendar days={s.days} /></Card>
        </>
      )}

      {adding && (
        <AddFoodSheet key={adding} onClose={() => setAdding(null)} date={date} meal={adding} mealLabel={MEALS.find((m) => m.id === adding)!.label} />
      )}
    </div>
  );
}
