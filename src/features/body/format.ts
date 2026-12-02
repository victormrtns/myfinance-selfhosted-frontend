import { parseDecimalInput } from '../../lib/money';
const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
export const formatKg = (n: number | null) => (n === null ? '—' : `${nf.format(n)} kg`);
export const formatPace = (pace: number | null) =>
  pace === null ? 'registre o primeiro peso' : pace <= 0 ? 'meta atingida' : `perca ~${nf.format(pace)} kg por mês`;
export const formatNum = (n: number) => nf.format(n);
export const formatDay = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('pt-BR', { timeZone: 'UTC' });

/** "82,4" → 82.4; null outside 30–300 kg (the API's range) or when not a number. */
export const parseWeight = (s: string): number | null => {
  const n = parseDecimalInput(s);
  return n >= 30 && n <= 300 ? n : null;
};
export const weeklyLabel = (n: number, target: number) => `${n} de ${target} pesagens esta semana`;
export const streakLabel = (n: number) => (n <= 0 ? null : n === 1 ? '1 semana seguida' : `${n} semanas seguidas`);
