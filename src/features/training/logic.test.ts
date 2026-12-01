import { describe, it, expect } from 'vitest';
import { closesWeek, monthRange, todaySession, weekStart, weekStreakLabel } from './logic';

const s = (date: string, type: 'JIU' | 'GYM') => ({ id: `${date}-${type}`, date, type, durationMin: null, note: null });

describe('training logic', () => {
  it('finds today\'s session of a type', () => {
    const list = [s('2027-01-04', 'JIU'), s('2027-01-03', 'GYM')];
    expect(todaySession(list, '2027-01-04', 'JIU')?.id).toBe('2027-01-04-JIU');
    expect(todaySession(list, '2027-01-04', 'GYM')).toBeUndefined();
  });
  it.each([[0, false], [1, false], [2, true], [3, false]])('week with %i sessions closes on the next: %s', (n, want) => {
    expect(closesWeek({ JIU: n, GYM: 0 })).toBe(want);
    expect(closesWeek({ JIU: 0, GYM: n })).toBe(want);
  });
  it('month range handles month lengths', () => {
    expect(monthRange('2027-02-14')).toEqual({ from: '2027-02-01', to: '2027-02-28' });
    expect(monthRange('2028-02-01')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
    expect(monthRange('2026-12-31')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
  });
  it('labels the streak', () => {
    expect(weekStreakLabel(0)).toBeNull();
    expect(weekStreakLabel(1)).toBe('1 semana seguida');
    expect(weekStreakLabel(4)).toBe('4 semanas seguidas');
  });
  it.each([['2026-11-30', '2026-11-30'], ['2026-12-06', '2026-11-30'], ['2027-01-01', '2026-12-28']])('week of %s starts on %s', (d, want) => {
    expect(weekStart(d)).toBe(want);
  });
});
