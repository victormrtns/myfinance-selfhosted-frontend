import type { WeightPoint } from './types';

export type Range = '30d' | '90d' | 'goal';
const DAY = 86_400_000;
export const ts = (d: string) => Date.parse(`${d}T00:00:00Z`);

/** Visible x window [from, to] in ms. "goal" runs from the first point to the deadline. */
export function rangeWindow(range: Range, today: number, firstPoint: number, deadline: number): [number, number] {
  if (range === 'goal') return [Math.min(firstPoint, today), deadline];
  return [today - (range === '30d' ? 30 : 90) * DAY, today];
}

export const inRange = <T extends { t: number }>(rows: T[], [from, to]: [number, number]) => rows.filter((r) => r.t >= from && r.t <= to);

/** Trailing 7-day mean over weigh-ins only (check-ins are a different scale/time of day). */
export function movingAverage(points: WeightPoint[], days = 7): { t: number; kg: number }[] {
  const w = points.filter((p) => p.source === 'WEIGH_IN').map((p) => ({ t: ts(p.date), kg: p.weightKg })).sort((a, b) => a.t - b.t);
  return w.map(({ t }) => {
    const win = w.filter((x) => x.t > t - days * DAY && x.t <= t);
    return { t, kg: Math.round((win.reduce((s, x) => s + x.kg, 0) / win.length) * 100) / 100 };
  });
}

/** Regular ticks: 2 kg, or 1 kg when the padded span is under 6 kg. Domain = 1 kg padding, snapped to the step. */
export function yAxis(values: number[]): { domain: [number, number]; ticks: number[] } {
  const lo0 = Math.min(...values) - 1, hi0 = Math.max(...values) + 1;
  const step = hi0 - lo0 < 6 ? 1 : 2;
  const lo = Math.floor(lo0 / step) * step, hi = Math.ceil(hi0 / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi; v += step) ticks.push(v);
  return { domain: [lo, hi], ticks };
}

/** ~`count` evenly spaced day-aligned ticks across the window. */
export function xTicks([from, to]: [number, number], count = 5): number[] {
  const step = Math.max(1, Math.round((to - from) / DAY / (count - 1))) * DAY;
  const ticks: number[] = [];
  for (let t = from; t <= to; t += step) ticks.push(t);
  return ticks;
}

/** Straight expected-pace segment start → goal, clipped to the window (null when it doesn't overlap). */
export function paceSegment(start: { t: number; kg: number }, goal: { t: number; kg: number }, [from, to]: [number, number]) {
  const a = Math.max(from, start.t), b = Math.min(to, goal.t);
  if (a >= b) return null;
  const at = (t: number) => start.kg + ((goal.kg - start.kg) * (t - start.t)) / (goal.t - start.t);
  return [{ x: a, y: at(a) }, { x: b, y: at(b) }];
}
