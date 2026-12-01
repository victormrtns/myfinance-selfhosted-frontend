import type { DietDay, ReserveMoveDto } from '../../api/types';
import { formatNum } from '../body/format';
import type { TrainingSession } from '../training/api';

/** One day ring: `pct` 0–1 of the arc, `done` closes it, `caption` says the state in words (never colour only). */
export type Ring = { pct: number; done: boolean; caption: string };

const LOADING: Ring = { pct: 0, done: false, caption: '…' };
/** Same rule as the backend diet streak (day-status.ts): ≥2 meals logged and kcal within target + margin. */
export const MIN_MEALS = 2;

export function dietRing(day: DietDay | undefined): Ring {
  if (!day) return LOADING;
  if (day.kcalTarget === null || day.limitKcal === null) return { pct: 0, done: false, caption: 'Sem meta de kcal' };
  const kcal = Math.round(day.totals.kcal);
  const counts = `${formatNum(kcal)} / ${formatNum(day.kcalTarget)} kcal`;
  if (kcal > day.limitKcal) return { pct: 1, done: false, caption: `Acima da meta · ${counts}` };
  if (day.mealsLogged >= MIN_MEALS) return { pct: 1, done: true, caption: `Dentro da meta · ${counts}` };
  return { pct: Math.min(1, kcal / day.kcalTarget), done: false, caption: counts };
}

export function trainingRing(sessions: TrainingSession[] | undefined, today: string): Ring {
  if (!sessions) return LOADING;
  const n = sessions.filter((s) => s.date === today).length;
  return n ? { pct: 1, done: true, caption: n > 1 ? 'Jiu e academia hoje' : 'Treinou hoje' } : { pct: 0, done: false, caption: 'Ainda não treinou' };
}

/** Deposits and euro buys count, like the backend monthlyDepositStreak. `moves` = one list per reserve. */
export function reserveRing(moves: (ReserveMoveDto[] | undefined)[] | undefined, today: string): Ring {
  if (!moves || moves.some((m) => !m)) return LOADING;
  const month = today.slice(0, 7);
  const done = moves.some((list) => list!.some((m) => (m.kind === 'DEPOSIT' || m.kind === 'FX_BUY') && m.date.startsWith(month)));
  return done ? { pct: 1, done: true, caption: 'Aportou neste mês' } : { pct: 0, done: false, caption: 'Sem aporte no mês' };
}
