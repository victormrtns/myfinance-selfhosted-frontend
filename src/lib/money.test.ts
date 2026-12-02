import { describe, it, expect } from 'vitest';
import { formatBRL, formatEUR, formatSignedBRL, parseDecimalInput, parseMoneyInput } from './money';

describe('money', () => {
  it('formats BRL from the API string', () => {
    expect(formatBRL('1234.5')).toBe('R$ 1.234,50');
    expect(formatBRL(8857.14, { cents: false })).toBe('R$ 8.857');
  });
  it('formats EUR pt-BR style and signed gains', () => {
    expect(formatEUR('1234.56').replace(/\s/g, ' ')).toBe('€ 1.234,56');
    expect(formatEUR(-5).replace(/\s/g, ' ')).toBe('-€ 5,00');
    expect(formatSignedBRL('300').replace(/\s/g, ' ')).toBe('+R$ 300,00');
    expect(formatSignedBRL('-12.5').replace(/\s/g, ' ')).toBe('−R$ 12,50');
    expect(formatSignedBRL('0').replace(/\s/g, ' ')).toBe('R$ 0,00');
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
