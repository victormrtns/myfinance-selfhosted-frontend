import { formatBRL } from '../../lib/money';
import type { ContributionSummary } from './api';

const abs = (v: string) => formatBRL(Math.abs(Number(v)));

/** The month's headline: how far below or past the minimum. */
export function statusText(c: Pick<ContributionSummary['current'], 'status' | 'vsMin'>): string {
  const d = Number(c.vsMin);
  if (d < 0 && c.status !== 'AT') return `Faltam ${abs(c.vsMin)} para o mínimo`;
  if (d > 0) return `Passou ${abs(c.vsMin)} do mínimo`;
  return d < 0 ? `No mínimo (faltam ${abs(c.vsMin)})` : 'Bateu o mínimo certinho';
}

export const STATUS_COLOR = { BELOW: 'text-negative', AT: 'text-gold-text', ABOVE: 'text-positive' } as const;

/** "R$ 200,00 a mais que o mês passado" / "… a menos que …" / "igual ao mês passado". */
const diff = (v: string, than: string, equal: string) => (Number(v) > 0 ? `${abs(v)} a mais que ${than}` : Number(v) < 0 ? `${abs(v)} a menos que ${than}` : `igual ${equal}`);

/** Plain-language comparisons; missing data (first month, no income) leaves the line out. */
export function comparisons(c: ContributionSummary['current']): string[] {
  const out: string[] = [];
  if (c.vsPrevMonth !== null) out.push(diff(c.vsPrevMonth, 'o mês passado', 'ao mês passado'));
  if (c.vsAvg3 !== null) out.push(diff(c.vsAvg3, 'a média dos 3 meses anteriores', 'à média dos 3 meses anteriores'));
  if (c.incomePct !== null) out.push(`${c.incomePct.toLocaleString('pt-BR')}% da renda do mês`);
  return out.map((s) => s.charAt(0).toUpperCase() + s.slice(1));
}

/** Confetti event when the current month is the record (and has money in it): fired once per month on this device. */
export const recordEvent = (s: Pick<ContributionSummary, 'recordMonth' | 'current'>): string | null =>
  s.recordMonth && s.recordMonth.month === s.current.month && Number(s.current.total) > 0 ? `contribution-record:${s.current.month}` : null;
