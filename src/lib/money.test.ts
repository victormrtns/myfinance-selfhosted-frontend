import { describe, it, expect } from 'vitest';
import { formatBRL, parseDecimalInput, parseMoneyInput } from './money';

describe('money', () => {
  it('formats BRL from the API string', () => {
    expect(formatBRL('1234.5')).toBe('R$ 1.234,50');
    expect(formatBRL(8857.14, { cents: false })).toBe('R$ 8.857');
  });
  it.each([
    ['1.234,56', '1234.56'],
    ['1234.56', '1234.56'],
    ['1234,5', '1234.50'],
    ['1.234', '1234.00'],
    ['R$ 70.000', '70000.00'],
    ['0', null],
    ['abc', null],
    ['12,345', null],
    ['', null],
  ])('parseMoneyInput(%j) → %j', (input, want) => expect(parseMoneyInput(input)).toBe(want));
  it.each([
    ['1.500', 1500], ['70.000', 70000], ['77,5', 77.5], ['77.5', 77.5], ['1.234,5', 1234.5], ['-2', -2], ['0', 0], ['', NaN], ['abc', NaN],
  ])('parseDecimalInput(%j) → %j', (input, want) => expect(parseDecimalInput(input)).toBe(want));
});
