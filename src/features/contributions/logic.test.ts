import { describe, it, expect } from 'vitest';
import { comparisons, recordEvent, statusText } from './logic';

const cur = (o: object) => ({ month: '2027-03', total: '1000.00', vsMin: '0.00', vsPrevMonth: null, vsAvg3: null, incomePct: null, status: 'AT' as const, ...o });
const nb = (s: string) => s.replace(/\u00a0/g, " ");

describe('statusText', () => {
  it.each([
    [{ status: 'BELOW', vsMin: '-300.00' }, 'Faltam R$ 300,00 para o mínimo'],
    [{ status: 'ABOVE', vsMin: '250.50' }, 'Passou R$ 250,50 do mínimo'],
    [{ status: 'AT', vsMin: '10.00' }, 'Passou R$ 10,00 do mínimo'],
    [{ status: 'AT', vsMin: '-10.00' }, 'No mínimo (faltam R$ 10,00)'],
    [{ status: 'AT', vsMin: '0.00' }, 'Bateu o mínimo certinho'],
  ] as const)('%o', (c, text) => expect(nb(statusText(c))).toBe(text));
});

describe('comparisons', () => {
  it('lists only what has data', () => {
    expect(comparisons(cur({}))).toEqual([]);
    expect(comparisons(cur({ vsPrevMonth: '200.00', vsAvg3: '-50.00', incomePct: 12.5 })).map(nb)).toEqual([
      'R$ 200,00 a mais que o mês passado', 'R$ 50,00 a menos que a média dos 3 meses anteriores', '12,5% da renda do mês',
    ]);
    expect(comparisons(cur({ vsPrevMonth: '0.00', vsAvg3: '0.00' }))).toEqual(['Igual ao mês passado', 'Igual à média dos 3 meses anteriores']);
  });
});

describe('recordEvent', () => {
  it('only when this month is the record and not empty', () => {
    expect(recordEvent({ recordMonth: { month: '2027-03', total: '1000.00' }, current: cur({}) })).toBe('contribution-record:2027-03');
    expect(recordEvent({ recordMonth: { month: '2027-02', total: '2000.00' }, current: cur({}) })).toBeNull();
    expect(recordEvent({ recordMonth: null, current: cur({ total: '0.00' }) })).toBeNull();
  });
});
