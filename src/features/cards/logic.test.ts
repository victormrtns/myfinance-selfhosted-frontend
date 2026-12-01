import { describe, it, expect } from 'vitest';
import { parseMoneyInput } from '../../lib/money';
import { STATUS_CHIP, invoiceMonthFor, paidOnTime, paymentDefault } from './logic';

describe('cards logic', () => {
  it('invoiceMonthFor: closing day inclusive, then next month', () => {
    expect(invoiceMonthFor('2026-12-10', 10)).toBe('2026-12');
    expect(invoiceMonthFor('2026-12-11', 10)).toBe('2027-01');
    expect(invoiceMonthFor('2026-05-01', 1)).toBe('2026-05');
  });
  it('invoiceMonthFor clamps the closing day to the month length', () => {
    expect(invoiceMonthFor('2027-02-28', 31)).toBe('2027-02');
    expect(invoiceMonthFor('2028-02-29', 30)).toBe('2028-02');
    expect(invoiceMonthFor('2027-04-30', 31)).toBe('2027-04');
  });
  it('status chip mapping', () => {
    expect(Object.fromEntries(Object.entries(STATUS_CHIP).map(([k, v]) => [k, v.label]))).toEqual({
      OPEN: 'Aberta', CLOSED: 'Fechada', PAID: 'Paga', PARTIAL: 'Parcial', OVERDUE: 'Vencida',
    });
    expect(STATUS_CHIP.OVERDUE.tone).toBe('negative');
    expect(STATUS_CHIP.PAID.tone).toBe('positive');
  });
  it('payment default = amount due, round-trips through the money parser', () => {
    expect(paymentDefault({ amountDue: '1234.5' })).toBe('1.234,50');
    expect(parseMoneyInput(paymentDefault({ amountDue: '1234.5' }))).toBe('1234.50');
    expect(paymentDefault({ amountDue: '0.00' })).toBe('0,00');
  });
  it('paidOnTime: due day itself counts, and only a payment that settles the invoice', () => {
    const inv = { dueDate: '2026-12-15', amountDue: '100.00' };
    expect(paidOnTime('2026-12-15', '100.00', inv)).toBe(true);
    expect(paidOnTime('2026-12-16', '100.00', inv)).toBe(false);
    expect(paidOnTime('2026-12-10', '40.00', inv)).toBe(false);
  });
});
