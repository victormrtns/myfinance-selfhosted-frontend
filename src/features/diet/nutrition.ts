import type { DayStatus } from '../../api/types';

export type AmountMode = 'grams' | 'units';

export function previewKcal(food: { kcal100g: number; unitGrams: number | null }, mode: AmountMode, amount: number): number | null {
  const grams = mode === 'grams' ? amount : food.unitGrams ? amount * food.unitGrams : null;
  return grams === null ? null : Math.round((food.kcal100g * grams) / 100);
}

const LABELS: Record<DayStatus, string> = {
  IN: 'Dentro da dieta', OUT: 'Fora da dieta', IN_PROGRESS: 'Em andamento', NO_TARGET: 'Sem meta de kcal', FUTURE: '',
};
export const statusLabel = (s: DayStatus) => LABELS[s];
