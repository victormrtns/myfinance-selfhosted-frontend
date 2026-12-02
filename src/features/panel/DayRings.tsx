import { useEffect, useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { Check } from 'lucide-react';
import { Card } from '../../components/ui';
import { apiFetch } from '../../api/client';
import type { ReserveMoveDto } from '../../api/types';
import { useConfetti } from '../../context/ConfettiContext';
import { useDietDay, useDietStreak } from '../diet/api';
import { useGoals } from '../goals/api';
import { useReserves } from '../reserves/api';
import { useTrainingSessions, useTrainingSummary } from '../training/api';
import { fireOnce, streakRecordEvents, trackMonth } from './celebrations';
import { dietRing, reserveRing, trainingRing, type Ring } from './rings';

const R = 30;
const C = 2 * Math.PI * R;

function DayRing({ label, ring, color }: { label: string; ring: Ring; color: string }) {
  // Starts empty and fills on the next frame, so the arc animates (CSS turns it off for reduced motion).
  const [shown, setShown] = useState(false);
  useEffect(() => { const id = requestAnimationFrame(() => setShown(true)); return () => cancelAnimationFrame(id); }, []);
  const pct = shown ? ring.pct : 0;
  return (
    <div className="flex min-w-0 flex-col items-center gap-1.5 text-center">
      <div className="relative h-[76px] w-[76px]">
        <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="38" cy="38" r={R} fill="none" strokeWidth="8" className="stroke-surface-sunken" />
          <circle
            cx="38" cy="38" r={R} fill="none" strokeWidth="8" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - pct)}
            className={`day-ring-arc stroke-current ${color} ${ring.pct === 0 ? 'opacity-0' : ''}`}
          />
        </svg>
        {ring.done && <Check className={`absolute inset-0 m-auto h-7 w-7 ${color}`} strokeWidth={3} aria-hidden />}
      </div>
      <p className="text-sm font-semibold text-content">{label}</p>
      <p className="text-xs leading-4 text-content-secondary">{ring.caption}</p>
    </div>
  );
}

/** Special confetti, once per event on this device: month closed with every goal on pace, streak record. */
function useSpecialConfetti() {
  const { burst } = useConfetti();
  const goals = useGoals().data;
  const training = useTrainingSummary().data;
  const diet = useDietStreak().data;
  const party = () => { burst({ particleCount: 140, spread: 120, origin: { y: 0.4 } }); };
  useEffect(() => {
    if (!goals) return;
    const event = trackMonth(goals);
    if (event) fireOnce(event, party);
  }, [goals?.month, goals?.onPace, goals?.total]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    for (const e of streakRecordEvents(training, diet)) fireOnce(e, party);
  }, [training?.weeklyStreak, training?.bestWeeklyStreak, diet?.current, diet?.record]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** "Anéis do dia" at the top of the Panel (A-02): diet within target today, trained today, saved this month. */
export function DayRings({ today }: { today: string }) {
  const diet = useDietDay(today);
  const sessions = useTrainingSessions(today, today);
  const reserves = useReserves();
  // Same query keys as useMoves, so the Reservas page shares the cache.
  const moves = useQueries({
    queries: (reserves.data ?? []).map((r) => ({
      queryKey: ['reserves', r.id, 'moves'],
      queryFn: () => apiFetch<ReserveMoveDto[]>(`/reserves/${r.id}/moves`),
    })),
  });
  useSpecialConfetti();

  return (
    <Card padding="sm" aria-label="Anéis do dia">
      <h2 className="sr-only">Anéis do dia</h2>
      <div className="grid grid-cols-3 gap-2">
        <DayRing label="Dieta" ring={dietRing(diet.data)} color="text-brand" />
        <DayRing label="Treino" ring={trainingRing(sessions.data, today)} color="text-gold" />
        <DayRing label="Reserva" ring={reserveRing(reserves.data && moves.map((q) => q.data), today)} color="text-positive" />
      </div>
    </Card>
  );
}
