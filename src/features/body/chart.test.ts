import { describe, it, expect } from 'vitest';
import { inRange, movingAverage, paceSegment, rangeWindow, ts, xTicks, yAxis } from './chart';
import type { WeightPoint } from './types';

const p = (date: string, weightKg: number, source: WeightPoint['source'] = 'WEIGH_IN'): WeightPoint => ({ date, weightKg, source, fasting: true, bodyFatPct: null });

describe('body chart helpers', () => {
  it('movingAverage: trailing 7 days, weigh-ins only', () => {
    const ma = movingAverage([p('2026-11-01', 90), p('2026-11-03', 88), p('2026-11-04', 70, 'CHECK_IN'), p('2026-11-07', 86), p('2026-11-08', 84)]);
    expect(ma.map((m) => m.kg)).toEqual([90, 89, 88, 86]); // 11-08 window = 11-02..11-08 → 88,86,84
  });
  it('yAxis: 2 kg steps, 1 kg when narrow, padded', () => {
    expect(yAxis([77, 84.3, 89.6])).toEqual({ domain: [76, 92], ticks: [76, 78, 80, 82, 84, 86, 88, 90, 92] });
    expect(yAxis([84.2, 85.1])).toEqual({ domain: [83, 87], ticks: [83, 84, 85, 86, 87] });
  });
  it('rangeWindow + inRange', () => {
    const today = ts('2026-12-01');
    const w = rangeWindow('30d', today, ts('2026-01-01'), ts('2027-05-31'));
    expect(w).toEqual([ts('2026-11-01'), today]);
    expect(rangeWindow('goal', today, ts('2026-01-01'), ts('2027-05-31'))).toEqual([ts('2026-01-01'), ts('2027-05-31')]);
    expect(inRange([{ t: ts('2026-10-31') }, { t: ts('2026-11-01') }], w)).toHaveLength(1);
  });
  it('xTicks: day-aligned, not crowded', () => {
    const t = xTicks([ts('2026-11-01'), ts('2026-12-01')]);
    expect(t.length).toBeLessThanOrEqual(6);
    expect(t[0]).toBe(ts('2026-11-01'));
  });
  it('paceSegment clips to the window', () => {
    const seg = paceSegment({ t: 0, kg: 90 }, { t: 100, kg: 80 }, [50, 200]);
    expect(seg).toEqual([{ x: 50, y: 85 }, { x: 100, y: 80 }]);
    expect(paceSegment({ t: 0, kg: 90 }, { t: 100, kg: 80 }, [150, 200])).toBeNull();
  });
});
