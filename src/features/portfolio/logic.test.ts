import { describe, it, expect } from 'vitest';
import { gainTone, isEmpty, pctText, type PortfolioDto } from './logic';

const side = { paidBrl: '0.00', valueBrl: '0.00', gainBrl: '0.00', gainPct: null };
const dto = (sats: number, eur: string): PortfolioDto => ({ ...side, neutralBrl: null, stale: false, btc: { ...side, sats }, eur: { ...side, eur } });

describe('portfolio logic', () => {
  it('pctText: signed, one decimal, pt-BR comma; nothing when there is no percentage', () => {
    expect(pctText(0.0857)).toBe('+8,6%');
    expect(pctText(-0.1)).toBe('−10,0%');
    expect(pctText(0)).toBe('0,0%');
    expect(pctText(null)).toBe('');
  });
  it('gainTone: green up, red down, neutral at zero or unknown', () => {
    expect(gainTone('1200.00')).toBe('text-positive');
    expect(gainTone('-0.01')).toBe('text-negative');
    expect(gainTone('0.00')).toBe('');
    expect(gainTone(null)).toBe('');
  });
  it('isEmpty: only when there is neither BTC nor euro', () => {
    expect(isEmpty(dto(0, '0.00'))).toBe(true);
    expect(isEmpty(dto(1, '0.00'))).toBe(false);
    expect(isEmpty(dto(0, '0.01'))).toBe(false);
  });
});
