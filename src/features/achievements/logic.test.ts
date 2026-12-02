import { describe, it, expect } from 'vitest';
import type { Achievement } from './api';
import { byGroup, countLabel, isHidden, medalState, progressLabel, progressPct, unlockedCount } from './logic';

const a = (code: string, group: string, over: Partial<Achievement> = {}): Achievement => ({
  code, group, tier: 'BRONZE', glyph: '1º', name: code, rule: 'r', unlockedAt: null, seenAt: null, progress: null, available: true, count: 0, repeatable: false, secret: false, ...over,
});

describe('achievements logic', () => {
  it('groups in the order received', () => {
    const list = [a('x1', 'Rumo à Espanha'), a('x2', 'Rumo à Espanha'), a('y1', 'Bitcoin')];
    expect(byGroup(list).map((g) => [g.group, g.medals.map((m) => m.code)])).toEqual([['Rumo à Espanha', ['x1', 'x2']], ['Bitcoin', ['y1']]]);
  });
  it('state: unlocked wins, unavailable is "em breve"', () => {
    expect(medalState(a('x', 'g'))).toBe('LOCKED');
    expect(medalState(a('x', 'g', { available: false }))).toBe('SOON');
    expect(medalState(a('x', 'g', { unlockedAt: '2027-01-01T00:00:00.000Z' }))).toBe('UNLOCKED');
    expect(unlockedCount([a('x', 'g'), a('y', 'g', { unlockedAt: '2027-01-01T00:00:00.000Z' })])).toBe(1);
  });
  it('"x3" only from the second time on; a surprise is hidden only while locked', () => {
    expect(countLabel(a('x', 'g', { count: 0 }))).toBeNull();
    expect(countLabel(a('x', 'g', { count: 1, repeatable: true }))).toBeNull();
    expect(countLabel(a('x', 'g', { count: 3, repeatable: true }))).toBe('x3');
    expect(isHidden(a('x', 'g', { secret: true }))).toBe(true);
    expect(isHidden(a('x', 'g', { secret: true, unlockedAt: '2027-01-01T00:00:00.000Z' }))).toBe(false);
    expect(isHidden(a('x', 'g'))).toBe(false);
  });
  it('progress is clamped to the bar and the label', () => {
    expect(progressPct(null)).toBe(0);
    expect(progressPct({ current: 2500, target: 10000 })).toBe(25);
    expect(progressPct({ current: 12000, target: 10000 })).toBe(100);
    expect(progressPct({ current: -1, target: 10 })).toBe(0);
    expect(progressLabel({ current: 9999.99, target: 10000 })).toBe('9.999,99 de 10.000');
    expect(progressLabel({ current: 12000, target: 10000 })).toBe('10.000 de 10.000');
  });
});
