import { formatNum } from '../body/format';
import type { TrainingCounts, TrainingSession, TrainingType } from './api';

export const WEEKLY_TARGET = 3;
export const TYPE_LABEL: Record<TrainingType, string> = { JIU: 'Jiu-jitsu', GYM: 'Academia' };

export const todaySession = (list: TrainingSession[], today: string, type: TrainingType) =>
  list.find((s) => s.date === today && s.type === type);

/** True when one more session this week is the 3rd: time for confetti. */
export const closesWeek = (week: TrainingCounts) => week.JIU + week.GYM === WEEKLY_TARGET - 1;

export const monthRange = (day: string) => {
  const [y, m] = day.split('-').map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { from: `${day.slice(0, 7)}-01`, to: `${day.slice(0, 7)}-${String(last).padStart(2, '0')}` };
};

export const weekStreakLabel = (n: number) => (n <= 0 ? null : n === 1 ? '1 semana seguida' : `${n} semanas seguidas`);

/** Monday of the Mon–Sun week holding `day` (same rule as the backend). */
export const weekStart = (day: string) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};

/** "+2", "−1,1" (true minus), "0"; null → null. */
export const signed = (n: number | null) => (n === null ? null : `${n > 0 ? '+' : n < 0 ? '−' : ''}${formatNum(Math.abs(n))}`);
/** Tone of a change: up is good unless `downIsGood` (weight, fat). */
export const toneOf = (n: number | null, downIsGood = false) =>
  n === null || n === 0 ? 'neutral' : (n < 0) === downIsGood ? 'good' : 'bad';
/** Difference this − prev; null when either side is missing. */
export const diff = (a: number | null, b: number | null) => (a === null || b === null ? null : Math.round((a - b) * 100) / 100);
/** "28/12" from "2026-12-28". */
export const dayMonth = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
