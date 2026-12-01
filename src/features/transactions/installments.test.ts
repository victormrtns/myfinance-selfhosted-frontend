import { describe, it, expect } from 'vitest';
import { buildTxBody, splitInstallments, toRecurrenceBody, txTitle, type TxForm } from './logic';

const form: TxForm = { kind: 'EXPENSE', reserveKind: 'DEPOSIT', amount: '1.000,00', accountId: 'acc', categoryId: '', date: '2027-01-31', description: 'Notebook', payWith: 'CARD', cardId: 'visa', installments: 3 };

describe('installments and recurrences', () => {
  it('sends installments only for a card purchase in 2x or more', () => {
    expect(buildTxBody(form)).toMatchObject({ body: { cardId: 'visa', installments: 3 } });
    expect(buildTxBody({ ...form, installments: 1 })).not.toHaveProperty('body.installments');
    expect(buildTxBody({ ...form, payWith: 'ACCOUNT' })).not.toHaveProperty('body.installments');
    expect(buildTxBody({ ...form, kind: 'INCOME' })).not.toHaveProperty('body.installments');
  });
  it('splits with the leftover cents on the first installment', () => {
    expect(splitInstallments('1000', 3)).toEqual(['333.34', '333.33', '333.33']);
    expect(splitInstallments('0.05', 2)).toEqual(['0.03', '0.02']);
  });
  it('titles an installment "Notebook 3/10"', () => {
    expect(txTitle({ description: 'Notebook', installmentNumber: 3, installmentCount: 10 })).toBe('Notebook 3/10');
    expect(txTitle({ description: 'Feira', installmentNumber: null, installmentCount: null })).toBe('Feira');
  });
  it('turns an entry into a recurrence starting on its date', () => {
    const b = buildTxBody({ ...form, installments: 1 });
    if (!('body' in b)) throw new Error('no body');
    expect(toRecurrenceBody(b.body, 'MONTHLY')).toEqual({
      kind: 'EXPENSE', amount: '1000.00', cardId: 'visa', description: 'Notebook', categoryId: null, frequency: 'MONTHLY', startDate: '2027-01-31',
    });
  });
});
