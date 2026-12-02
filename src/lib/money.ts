import { mask } from './privacy';

// Every formatter here returns through mask(): with privacy mode on they all answer "••••".
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const eur = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'EUR' });
const brlWhole = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });

/** The API sends money as "1234.50"; numbers are accepted for derived values (goal pace). */
export const formatBRL = (v: string | number, opts: { cents?: boolean } = {}) =>
  mask((opts.cents === false ? brlWhole : brl).format(Number(v)));

/** Chart axes: 12500 → "12,5 mil". */
export const formatCompact = (v: number) => mask(compact.format(v));

/** pt-BR typing → dot-decimal string: "1.234,5" → "1234.5", "1.500" → "1500", "77.5" stays. */
function normalizeInput(s: string): string {
  const t = s.trim().replace(/^R\$\s*/, '');
  if (t.includes(',')) return t.replace(/\./g, '').replace(',', '.');
  return /^-?\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t;
}

/** A pt-BR number as typed ("77,5", "1.500", "-2") → number; NaN if not a number. */
export function parseDecimalInput(s: string): number {
  const n = normalizeInput(s);
  return /^-?\d+(\.\d+)?$/.test(n) ? Number(n) : NaN;
}

/** What the user types ("1.234,56", "1234,5", "R$ 70.000") → the API string "1234.56"; null if not a positive amount. */
export function parseMoneyInput(s: string): string | null {
  const normalized = normalizeInput(s);
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(normalized)) return null;
  const n = Number(normalized);
  return n > 0 ? n.toFixed(2) : null;
}

/** "1234.5" → "€ 1.234,50" (pt-BR digits, symbol first like R$). */
export const formatEUR = (v: string | number) => mask(eur.format(Number(v)).replace(/^(-?)\s*([\d.,]+)\s*€$/, '$1€ $2'));

/** Gains with an explicit sign: "+R$ 300,00", "−R$ 12,50", "R$ 0,00". */
export const formatSignedBRL = (v: string | number) => {
  const n = Number(v);
  return mask(`${n > 0 ? '+' : n < 0 ? '−' : ''}${brl.format(Math.abs(n))}`);
};
