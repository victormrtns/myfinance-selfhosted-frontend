import { describe, it, expect } from 'vitest';
import type { DietDay, ReserveMoveDto } from '../../api/types';
import type { TrainingSession } from '../training/api';
import { dietRing, reserveRing, trainingRing } from './rings';

const day = (over: Partial<DietDay> & { kcal?: number }): DietDay => ({
  date: '2026-12-01', kcalTarget: 2000, marginPct: 5, limitKcal: 2100, status: 'IN_PROGRESS',
  meals: {} as DietDay['meals'], totals: { kcal: over.kcal ?? 0, protein: 0, carbs: 0, fat: 0 }, mealsLogged: 0, ...over,
});

describe('dietRing', () => {
  it('loading and no target', () => {
    expect(dietRing(undefined)).toMatchObject({ done: false, caption: '…' });
    expect(dietRing(day({ kcalTarget: null, limitKcal: null }))).toMatchObject({ done: false, caption: 'Sem meta de kcal' });
  });
  it('partial arc while fewer than 2 meals are logged', () => {
    expect(dietRing(day({ kcal: 500, mealsLogged: 1 }))).toMatchObject({ pct: 0.25, done: false });
  });
  it('closes with ≥2 meals within target + margin (limit inclusive)', () => {
    expect(dietRing(day({ kcal: 2100, mealsLogged: 3 }))).toMatchObject({ pct: 1, done: true });
    expect(dietRing(day({ kcal: 2100, mealsLogged: 3 })).caption).toMatch(/^Dentro da meta/);
  });
  it('over the limit: full arc, not done, says so', () => {
    const r = dietRing(day({ kcal: 2101, mealsLogged: 3 }));
    expect(r).toMatchObject({ pct: 1, done: false });
    expect(r.caption).toMatch(/^Acima da meta/);
  });
});

const s = (date: string, type: 'JIU' | 'GYM' = 'JIU'): TrainingSession => ({ id: date + type, date, type, durationMin: null, note: null });

describe('trainingRing', () => {
  it('closes when any session is today (2026 counts too)', () => {
    expect(trainingRing([s('2026-12-01')], '2026-12-01')).toMatchObject({ done: true, caption: 'Treinou hoje' });
    expect(trainingRing([s('2026-12-01'), s('2026-12-01', 'GYM')], '2026-12-01').caption).toBe('Jiu e academia hoje');
  });
  it('open when nothing today', () => {
    expect(trainingRing([s('2026-11-30')], '2026-12-01')).toMatchObject({ pct: 0, done: false });
    expect(trainingRing(undefined, '2026-12-01').caption).toBe('…');
  });
});

const m = (date: string, kind: ReserveMoveDto['kind']): ReserveMoveDto => ({ id: date + kind, date, kind, amount: '10', note: null });

describe('reserveRing', () => {
  it('a deposit or euro buy this month closes it, in any reserve', () => {
    expect(reserveRing([[m('2026-11-30', 'DEPOSIT')], [m('2026-12-01', 'FX_BUY')]], '2026-12-15').done).toBe(true);
    expect(reserveRing([[m('2026-12-02', 'DEPOSIT')]], '2026-12-15').done).toBe(true);
  });
  it('withdrawals and last month do not count', () => {
    expect(reserveRing([[m('2026-12-02', 'WITHDRAW'), m('2026-11-30', 'DEPOSIT')]], '2026-12-15').done).toBe(false);
    expect(reserveRing([], '2026-12-15').done).toBe(false);
  });
  it('loading while any reserve list is missing', () => {
    expect(reserveRing([[], undefined], '2026-12-15').caption).toBe('…');
  });
});
