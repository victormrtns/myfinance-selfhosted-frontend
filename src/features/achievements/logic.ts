import type { Achievement, Tier } from './api';
import { mask } from '../../lib/privacy';

export const TIER_LABEL: Record<Tier, string> = { BRONZE: 'Bronze', PRATA: 'Prata', OURO: 'Ouro', LENDARIA: 'Lendária' };
/** Medal face, ring and glyph colour per tier (design canvas, artboard Medalhas). */
export const TIER_COLORS: Record<Tier, { fill: string; ring: string; text: string }> = {
  BRONZE: { fill: '#C98A55', ring: '#8A5224', text: '#2B1806' },
  PRATA: { fill: '#D5D6D9', ring: '#8E9096', text: '#2A2C31' },
  OURO: { fill: '#F2B705', ring: '#A87C00', text: '#3A2A00' },
  LENDARIA: { fill: '#A50F25', ring: '#F2B705', text: '#FFFFFF' },
};

export type MedalState = 'UNLOCKED' | 'LOCKED' | 'SOON';
export const medalState = (a: Achievement): MedalState => (a.unlockedAt ? 'UNLOCKED' : a.available ? 'LOCKED' : 'SOON');

/** Groups in the order the API sends them (catalog order). */
export function byGroup(list: Achievement[]): { group: string; medals: Achievement[] }[] {
  const out: { group: string; medals: Achievement[] }[] = [];
  for (const a of list) {
    const last = out[out.length - 1];
    if (last?.group === a.group) last.medals.push(a); else out.push({ group: a.group, medals: [a] });
  }
  return out;
}

/** "x3" on a medal earned more than once. */
export const countLabel = (a: Achievement) => (a.count > 1 ? `x${a.count}` : null);
/** A surprise still locked: nothing to read but "???". */
export const isHidden = (a: Achievement) => a.secret && !a.unlockedAt;

export const unlockedCount = (list: Achievement[]) => list.filter((a) => a.unlockedAt).length;

/** Bar width, 0–100. */
export const progressPct = (p: Achievement['progress']) =>
  !p || p.target <= 0 ? 0 : Math.min(100, Math.max(0, (p.current / p.target) * 100));

const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
/** "2.500 de 10.000"; never shows more than the target. Progress carries no unit and is often R$ or sats, so privacy mode hides all of it. */
export const progressLabel = (p: NonNullable<Achievement['progress']>) => mask(`${nf.format(Math.min(p.current, p.target))} de ${nf.format(p.target)}`);

export const unlockedOn = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
