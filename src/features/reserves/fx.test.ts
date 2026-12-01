import { describe, it, expect } from 'vitest';
import { effectiveRate, formatRate } from './fx';

describe('fx helpers', () => {
  it.each([
    ['1000.00', '6150.00', 6.15],
    ['200.00', '1234.56', 6.1728],
    [null, '10.00', null],
    ['10.00', null, null],
  ])('effectiveRate(%j, %j) → %j', (eur, brl, want) => {
    const r = effectiveRate(eur, brl);
    if (want === null) expect(r).toBeNull(); else expect(r).toBeCloseTo(want, 4);
  });
  it('formats the rate in pt-BR', () => expect(formatRate('6.15')).toBe('R$ 6,1500 / €'));
});
