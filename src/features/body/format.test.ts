import { describe, it, expect } from 'vitest';
import { formatKg, formatPace, parseWeight, streakLabel, weeklyLabel } from './format';

describe('body format', () => {
  it('formatKg', () => {
    expect(formatKg(82.4)).toBe('82,4 kg');
    expect(formatKg(null)).toBe('—');
  });
  it('formatPace', () => {
    expect(formatPace(1.1667)).toBe('perca ~1,2 kg por mês');
    expect(formatPace(0)).toBe('meta atingida');
    expect(formatPace(null)).toBe('registre o primeiro peso');
  });
});

describe('weigh-in helpers', () => {
  it.each([
    ['82,4', 82.4], ['82.4', 82.4], [' 90 ', 90], ['', null], ['abc', null], ['29,9', null], ['300,1', null], ['300', 300],
  ])('parseWeight(%j) → %j', (input, expected) => {
    expect(parseWeight(input)).toBe(expected);
  });
  it.each([
    [0, 3, '0 de 3 pesagens esta semana'], [1, 3, '1 de 3 pesagens esta semana'], [4, 3, '4 de 3 pesagens esta semana'],
  ])('weeklyLabel(%i, %i)', (n, target, expected) => {
    expect(weeklyLabel(n, target)).toBe(expected);
  });
  it.each([[0, null], [1, '1 semana seguida'], [5, '5 semanas seguidas']])('streakLabel(%i)', (n, expected) => {
    expect(streakLabel(n)).toBe(expected);
  });
});
