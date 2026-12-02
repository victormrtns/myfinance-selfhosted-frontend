import { describe, it, expect } from 'vitest';
import { closesWeek, dayMonth, diff, monthRange, signed, todaySession, toneOf, weekStart, weekStreakLabel } from './logic';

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
  it.each<[number | null, string | null]>([[2, '+2'], [-1.1, '−1,1'], [0, '0'], [null, null]])('signed(%s) = %s', (n, want) => {
    expect(signed(n)).toBe(want);
  });
  it.each<[number | null, boolean, string]>([[2, false, 'good'], [-2, false, 'bad'], [-0.5, true, 'good'], [0.5, true, 'bad'], [0, true, 'neutral'], [null, false, 'neutral']])(
    'toneOf(%s, downIsGood=%s) = %s', (n, down, want) => { expect(toneOf(n, down)).toBe(want); });
  it('diff and dayMonth', () => {
    expect(diff(5, 3)).toBe(2);
    expect(diff(80, null)).toBeNull();
    expect(diff(-1.1, -1)).toBe(-0.1);
    expect(dayMonth('2026-12-28')).toBe('28/12');
  });
});
