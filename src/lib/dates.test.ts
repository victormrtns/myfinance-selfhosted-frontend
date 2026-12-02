import { describe, it, expect } from 'vitest';
import { addDays, formatDayLabel } from './dates';

describe('dates', () => {
  it('addDays', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('formatDayLabel', () => {
    expect(formatDayLabel('2026-12-05', '2026-12-05')).toBe('Hoje');
    expect(formatDayLabel('2026-12-04', '2026-12-05')).toBe('Ontem');
    expect(formatDayLabel('2026-12-01', '2026-12-05')).toBe('ter., 1 de dez.');
  });
});
