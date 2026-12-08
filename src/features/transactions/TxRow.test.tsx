import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { TransactionDto } from '../../api/types';
import { TxRow } from './TxRow';

const base: TransactionDto = {
  id: 't', date: '2026-12-01', accountId: 'acc', accountName: 'Nubank', categoryId: null, categoryName: 'Mercado', categoryColor: null,
  kind: 'EXPENSE', amount: '10.00', description: 'Feira', note: null, reserveMoveId: null, reserveKind: null,
};
const html = (t: TransactionDto) => renderToStaticMarkup(<ul><TxRow t={t} reserveName="Reserva Espanha" onOpen={() => {}} /></ul>);
const text = (t: TransactionDto) => html(t).replace(/<[^>]+>/g, ' ');

describe('TxRow', () => {
  it('old-style account row still shows the account (no card fields at all)', () => {
    expect(text(base)).toContain('Mercado · Nubank');
    expect(html(base)).not.toContain('aria-label="Cartão"');
  });
  it('card purchase with null account shows the card name and icon, never "null"', () => {
    const t = { ...base, accountId: null, accountName: null, cardId: 'c', cardName: 'Visa', invoiceMonth: '2026-12' };
    expect(text(t)).toContain('Mercado · Visa');
    expect(html(t)).toContain('aria-label="Cartão"');
    expect(html(t)).not.toContain('null');
  });
  it('card purchase booked in a later invoice shows the real date month tag', () => {
    const t = { ...base, accountId: null, accountName: null, cardId: 'c', cardName: 'Santander', date: '2026-12-07', invoiceMonth: '2027-01', bookingMonth: '2027-01' };
    expect(text(t)).toContain('Mercado · Santander · fatura de jan');
    expect(text({ ...t, date: '2026-12-05', invoiceMonth: '2026-12', bookingMonth: '2026-12' })).not.toContain('fatura');
  });
  it('null account and no card renders without a dangling separator', () => {
    const t = text({ ...base, accountId: null, accountName: null });
    expect(t).toContain('Mercado');
    expect(t).not.toContain('·');
    expect(t).not.toContain('null');
  });
  it('card payment row is distinct', () => {
    const t = text({ ...base, kind: 'CARD_PAYMENT', cardId: 'c', cardName: 'Visa', invoiceMonth: '2026-11', description: 'x' });
    expect(t).toContain('Pagamento da fatura · Visa');
    expect(t).toContain('Nubank');
  });
  it('euro buy paid from an account is labelled as euros, not a Spain deposit', () => {
    const t = text({ ...base, kind: 'RESERVE', amount: '6150.00', description: 'Compra de euro', reserveMoveId: 'm', reserveKind: 'FX_BUY', categoryName: null });
    expect(t).toContain('Compra de euro');
    expect(t).toContain('Euros · Nubank');
    expect(t).not.toContain('depósito');
  });
  it('transfer shows "Transferência", origin → destination and no sign', () => {
    const t = text({ ...base, kind: 'TRANSFER', description: 'Transferência', categoryName: null, accountName: 'Nubank', toAccountId: 'i', toAccountName: 'Inter' });
    expect(t).toContain('Transferência');
    expect(t).toContain('Nubank → Inter');
    expect(t).not.toContain('−');
    expect(t).not.toContain('Sem categoria');
  });
});
