import { describe, it, expect } from 'vitest';
import { buildMonthGrid, formatBR } from './calendar';

describe('buildMonthGrid', () => {
  it('starts on Monday and pads whole weeks', () => {
    const g = buildMonthGrid(2026, 12); // 1 Dec 2026 is a Tuesday
    expect(g[0]).toEqual({ date: '2026-11-30', inMonth: false });
    expect(g[1]).toEqual({ date: '2026-12-01', inMonth: true });
    expect(g.length % 7).toBe(0);
    expect(g.at(-1)).toEqual({ date: '2027-01-03', inMonth: false });
    expect(g.filter((c) => c.inMonth)).toHaveLength(31);
  });
  it('month starting on Monday has no lead days', () => {
    const g = buildMonthGrid(2027, 2); // 1 Feb 2027 is a Monday, 28 days
    expect(g[0].date).toBe('2027-02-01');
    expect(g).toHaveLength(28);
  });
  it('formatBR', () => expect(formatBR('2026-12-05')).toBe('05/12/2026'));
});
