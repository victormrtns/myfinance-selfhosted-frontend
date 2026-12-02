import { mask } from '../../lib/privacy';

const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const hhmm = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });

export const SATS_PER_BTC = 100_000_000;
export const MILLION = 1_000_000;

/** 1234567 → "1.234.567" */
export const formatSats = (sats: number) => mask(nf.format(sats));

/** Sats → "0,01234567" BTC, exact (no float division). */
export function formatBtc(sats: number): string {
  const abs = Math.abs(Math.trunc(sats));
  return mask(`${sats < 0 ? '−' : ''}${nf.format(Math.floor(abs / SATS_PER_BTC))},${String(abs % SATS_PER_BTC).padStart(8, '0')}`);
}

/** "1.000.000", "1 000 000", "1000000" → 1000000; null unless a positive whole number. */
export function parseSatsInput(s: string): number | null {
  const t = s.trim().replace(/[\s.]/g, '');
  if (!/^\d{1,16}$/.test(t)) return null;
  const n = Number(t);
  return n > 0 && n <= 2_100_000_000_000_000 ? n : null;
}

/** Live formatting while typing: keeps only digits and adds thousand separators. Never masked: it is what the user is typing. */
export const maskSatsInput = (s: string) => {
  const digits = s.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 16);
  return digits ? nf.format(Number(digits)) : '';
};

/** ISO timestamp → "14:05" in São Paulo. */
export const quoteTime = (iso: string) => hhmm.format(new Date(iso));

const prevMonth = (m: string) => {
  const [y, mo] = m.split('-').map(Number);
  return mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, '0')}`;
};

/**
 * HODL streak: consecutive months with a positive net entry, ending this month — or last month,
 * since the current month isn't over yet and shouldn't break the streak.
 */
export function hodlStreak(entries: readonly { date: string; sats: number }[], today: string): number {
  const net = new Map<string, number>();
  for (const e of entries) net.set(e.date.slice(0, 7), (net.get(e.date.slice(0, 7)) ?? 0) + e.sats);
  let m = today.slice(0, 7);
  if (!((net.get(m) ?? 0) > 0)) m = prevMonth(m);
  let streak = 0;
  while ((net.get(m) ?? 0) > 0) { streak++; m = prevMonth(m); }
  return streak;
}
