import { describe, it, expect } from 'vitest';
import { daysUntil, formatGoalValue, longDate, monthLabel, paceText } from './format';
import { formatBRL } from '../../lib/money';

const base = { kind: 'CUSTOM' as const, unit: 'livros', target: 12, startValue: 0, current: 3, monthlyPace: 1.5 };

describe('goal format', () => {
  it('formatGoalValue', () => {
    expect(formatGoalValue(70000, 'BRL')).toBe('R$ 70.000');
    expect(formatGoalValue(5_000_000, 'sats')).toBe('5.000.000 sats');
    expect(formatGoalValue(82.4, 'kg')).toBe('82,4 kg');
    expect(formatGoalValue(1234.56, 'BRL', true)).toBe(formatBRL('1234.56'));
    expect(formatGoalValue(0.25, 'livros')).toBe('0,25 livros');
  });
  it('paceText', () => {
    expect(paceText({ ...base, kind: 'SPAIN_RESERVE', unit: 'BRL', target: 70000, monthlyPace: 8857.14 }, '2026-12-10')).toBe('guarde R$ 8.857 em dezembro');
    expect(paceText({ ...base, kind: 'WEIGHT', unit: 'kg', target: 77, startValue: 84, monthlyPace: 0.94 }, '2026-12-10')).toBe('perca ~0,9 kg este mês');
    expect(paceText({ ...base, unit: 'sats', target: 5_000_000, monthlyPace: 384615.38 }, '2026-12-10')).toBe('+384.615 sats em dezembro');
    expect(paceText(base, '2026-12-10')).toBe('+1,5 livros em dezembro');
    expect(paceText({ ...base, target: 80, startValue: 90, unit: 'cm', monthlyPace: 2 }, '2027-01-10')).toBe('−2 cm em janeiro');
    expect(paceText({ ...base, monthlyPace: 0 }, '2026-12-10')).toBe('meta atingida');
    expect(paceText({ ...base, kind: 'WEIGHT', current: null }, '2026-12-10')).toBe('registre a primeira consulta');
  });
  it('dates', () => {
    expect(monthLabel('2026-11')).toBe('Novembro');
    expect(longDate('2027-10-01')).toBe('1 de outubro de 2027');
    expect(daysUntil('2027-10-01', '2026-12-01')).toBe(304);
  });
});
