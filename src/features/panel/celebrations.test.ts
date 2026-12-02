import { describe, it, expect, vi } from 'vitest';
import { closedMonthEvent, fireOnce, streakRecordEvents, trackMonth } from './celebrations';

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe('fireOnce', () => {
  it('fires the first time only, per event', () => {
    const store = memory();
    const fire = vi.fn();
    expect(fireOnce('a', fire, store)).toBe(true);
    expect(fireOnce('a', fire, store)).toBe(false);
    expect(fireOnce('b', fire, store)).toBe(true);
    expect(fire).toHaveBeenCalledTimes(2);
  });
  it('still fires when storage throws or is missing', () => {
    const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
    const fire = vi.fn();
    expect(fireOnce('a', fire, broken)).toBe(true);
    expect(fireOnce('a', fire, null)).toBe(true);
    expect(fire).toHaveBeenCalledTimes(2);
  });
});

describe('streakRecordEvents', () => {
  it('training: streak equal to best and above 1', () => {
    expect(streakRecordEvents({ weeklyStreak: 4, bestWeeklyStreak: 4 }, undefined)).toEqual(['training-streak:4']);
    expect(streakRecordEvents({ weeklyStreak: 1, bestWeeklyStreak: 1 }, undefined)).toEqual([]);
    expect(streakRecordEvents({ weeklyStreak: 3, bestWeeklyStreak: 5 }, undefined)).toEqual([]);
  });
  it('diet: current equal to record and above 1', () => {
    expect(streakRecordEvents(undefined, { current: 7, record: 7 })).toEqual(['diet-streak:7']);
    expect(streakRecordEvents(undefined, { current: 0, record: 0 })).toEqual([]);
    expect(streakRecordEvents(undefined, { current: 2, record: 9 })).toEqual([]);
  });
});

describe('closedMonthEvent / trackMonth', () => {
  it('fires for the previous month only when its last snapshot had every goal on pace', () => {
    expect(closedMonthEvent({ month: '2027-01', allOnPace: true }, { month: '2027-02', onPace: 1, total: 4 }).event).toBe('month-on-pace:2027-01');
    expect(closedMonthEvent({ month: '2027-01', allOnPace: false }, { month: '2027-02', onPace: 4, total: 4 }).event).toBeNull();
    expect(closedMonthEvent({ month: '2027-02', allOnPace: true }, { month: '2027-02', onPace: 4, total: 4 }).event).toBeNull();
    expect(closedMonthEvent(null, { month: '2027-02', onPace: 4, total: 4 }).event).toBeNull();
  });
  it('no goals is not "all on pace"', () => {
    expect(closedMonthEvent(null, { month: '2027-02', onPace: 0, total: 0 }).snap.allOnPace).toBe(false);
  });
  it('trackMonth keeps the snapshot across visits', () => {
    const store = memory();
    expect(trackMonth({ month: '2027-01', onPace: 3, total: 3 }, store)).toBeNull();
    expect(trackMonth({ month: '2027-02', onPace: 0, total: 3 }, store)).toBe('month-on-pace:2027-01');
    expect(trackMonth({ month: '2027-02', onPace: 0, total: 3 }, store)).toBeNull();
  });
});
