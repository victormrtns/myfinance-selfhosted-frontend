import type { BodySummary as BaseSummary } from '../../api/types';

export type WeighIn = { id: string; date: string; weightKg: number; fasting: boolean; note: string | null };
export type WeighInInput = { date: string; weightKg: number; fasting: boolean; note?: string | null };
export type WeightPoint = { date: string; weightKg: number; source: 'WEIGH_IN' | 'CHECK_IN'; fasting: boolean | null; bodyFatPct: number | null };

/** /body/summary: the weight series merges weigh-ins and check-ins (same day: weigh-in wins). */
export type BodySummary = Omit<BaseSummary, 'history'> & {
  currentKg: number | null;
  weighInsThisWeek: number;
  weeklyTarget: number;
  weeklyStreak: number;
  history: WeightPoint[];
};
