import type { GoalDto, GoalStatus } from '../../api/types';
import type { Tone } from '../../components/ui';
import { formatBRL } from '../../lib/money';
import { mask } from '../../lib/privacy';

const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const nf0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'long', timeZone: 'UTC' });
const longFmt = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const utc = (day: string) => new Date(`${day}T00:00:00Z`);

export const STATUS_LABEL: Record<GoalStatus, string> = { AHEAD: 'Adiantado', ON_TRACK: 'No ritmo', BEHIND: 'Atrasado', NO_DATA: 'Sem dados ainda' };
export const STATUS_TONE: Record<GoalStatus, Tone> = { AHEAD: 'positive', ON_TRACK: 'positive', BEHIND: 'warning', NO_DATA: 'neutral' };

/** Goal units that are money or sats (hidden in privacy mode); "kg" and "treinos" are not. */
const isMoneyUnit = (unit: string) => /^(sats?|btc|brl|r\$|eur|€|usd|us\$|\$)$/i.test(unit.trim());
const amount = (v: number, unit: string) => {
  const text = (unit === 'sats' ? nf0 : nf).format(v);
  return `${isMoneyUnit(unit) ? mask(text) : text} ${unit}`;
};

/** `cents`: a balance ("R$ 1.234,56"); targets and paces stay whole. */
export const formatGoalValue = (v: number, unit: string, cents = false) => (unit === 'BRL' ? formatBRL(v, { cents }) : amount(v, unit));

export function paceText(g: Pick<GoalDto, 'kind' | 'unit' | 'target' | 'startValue' | 'current' | 'monthlyPace'>, today: string): string {
  if (g.current === null) return 'registre a primeira consulta';
  if (g.monthlyPace <= 0) return 'meta atingida';
  if (g.kind === 'WEIGHT') return `perca ~${nf1.format(g.monthlyPace)} kg este mês`;
  const month = monthName.format(utc(`${today.slice(0, 7)}-01`));
  if (g.unit === 'BRL') return `guarde ${formatBRL(g.monthlyPace, { cents: false })} em ${month}`;
  return `${g.target < g.startValue ? '−' : '+'}${amount(g.monthlyPace, g.unit)} em ${month}`;
}

export const monthLabel = (month: string) => {
  const s = monthName.format(utc(`${month}-01`));
  return s.charAt(0).toUpperCase() + s.slice(1);
};
export const longDate = (day: string) => longFmt.format(utc(day));
export const daysUntil = (day: string, today: string) => Math.round((utc(day).getTime() - utc(today).getTime()) / 86_400_000);
