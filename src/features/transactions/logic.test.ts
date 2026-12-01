import { describe, it, expect, vi } from 'vitest';
import type { CategoryDto, TransactionDto } from '../../api/types';
import { buildTxBody, categoriesFor, celebrate, groupByDay, monthTitle, savingsText, shiftMonth, streakText, type TxForm } from './logic';

const form: TxForm = { kind: 'EXPENSE', reserveKind: 'DEPOSIT', amount: '1.234,56', accountId: 'acc', categoryId: 'cat', date: '2026-12-01', description: ' Mercado ' };
const tx = (id: string, date: string): TransactionDto => ({
  id, date, accountId: 'acc', accountName: 'Nubank', categoryId: null, categoryName: null, categoryColor: null,
  kind: 'EXPENSE', amount: '10.00', description: id, note: null, reserveMoveId: null, reserveKind: null,
});
const cat = (id: string, kind: CategoryDto['kind'], archived = false): CategoryDto => ({ id, name: id, kind, color: '#000000', archived });

describe('transactions logic', () => {
  it('buildTxBody parses pt-BR money and trims', () => {
    expect(buildTxBody(form)).toEqual({ body: { kind: 'EXPENSE', amount: '1234.56', accountId: 'acc', date: '2026-12-01', description: 'Mercado', categoryId: 'cat' } });
    expect(buildTxBody({ ...form, categoryId: '' })).toMatchObject({ body: { categoryId: null } });
  });
  it('buildTxBody validates', () => {
    expect(buildTxBody({ ...form, amount: '0' })).toEqual({ error: 'Valor inválido' });
    expect(buildTxBody({ ...form, amount: 'abc' })).toEqual({ error: 'Valor inválido' });
    expect(buildTxBody({ ...form, accountId: '' })).toEqual({ error: 'Escolha a conta' });
    expect(buildTxBody({ ...form, description: '  ' })).toEqual({ error: 'Informe a descrição' });
  });
  it('buildTxBody on a card sends cardId instead of accountId', () => {
    const c = { ...form, payWith: 'CARD' as const, cardId: 'card' };
    expect(buildTxBody(c)).toEqual({ body: { kind: 'EXPENSE', amount: '1234.56', cardId: 'card', date: '2026-12-01', description: 'Mercado', categoryId: 'cat' } });
    expect(buildTxBody({ ...c, kind: 'INCOME' })).toMatchObject({ body: { kind: 'INCOME', cardId: 'card' } });
    expect(buildTxBody({ ...c, cardId: '' })).toEqual({ error: 'Escolha o cartão' });
    expect(buildTxBody({ ...c, accountId: '' })).toMatchObject({ body: { cardId: 'card' } });
  });
  it('buildTxBody for a reserve move: no category, description optional, needs the reserve', () => {
    const r = { ...form, kind: 'RESERVE' as const, reserveKind: 'WITHDRAW' as const, description: '' };
    expect(buildTxBody(r, 'res')).toEqual({ body: { kind: 'RESERVE', amount: '1234.56', accountId: 'acc', date: '2026-12-01', reserveId: 'res', reserveKind: 'WITHDRAW' } });
    expect(buildTxBody(r)).toEqual({ error: 'Reserva não encontrada' });
  });
  it('buildTxBody for a transfer: origin and destination, no category, description optional', () => {
    const t = { ...form, kind: 'TRANSFER' as const, toAccountId: 'acc2', description: '' };
    expect(buildTxBody(t)).toEqual({ body: { kind: 'TRANSFER', amount: '1234.56', accountId: 'acc', toAccountId: 'acc2', date: '2026-12-01' } });
    expect(buildTxBody({ ...t, payWith: 'CARD', cardId: 'card' })).toMatchObject({ body: { accountId: 'acc', toAccountId: 'acc2' } });
    expect(buildTxBody({ ...t, toAccountId: '' })).toEqual({ error: 'Escolha a conta de destino' });
    expect(buildTxBody({ ...t, toAccountId: 'acc' })).toEqual({ error: 'Escolha contas diferentes' });
    expect(categoriesFor([cat('food', 'EXPENSE')], 'TRANSFER')).toEqual([]);
  });
  it('categoriesFor filters by kind and hides archived', () => {
    const cats = [cat('food', 'EXPENSE'), cat('old', 'EXPENSE', true), cat('salary', 'INCOME')];
    expect(categoriesFor(cats, 'EXPENSE').map((c) => c.id)).toEqual(['food']);
    expect(categoriesFor(cats, 'INCOME').map((c) => c.id)).toEqual(['salary']);
    expect(categoriesFor(cats, 'RESERVE')).toEqual([]);
  });
  it('groupByDay keeps newest-first order', () => {
    const g = groupByDay([tx('a', '2026-12-03'), tx('b', '2026-12-03'), tx('c', '2026-12-01')]);
    expect(g.map((d) => [d.day, d.items.map((t) => t.id)])).toEqual([['2026-12-03', ['a', 'b']], ['2026-12-01', ['c']]]);
    expect(groupByDay([])).toEqual([]);
  });
  it('months', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
    expect(monthTitle('2026-12')).toBe('Dezembro 2026');
  });
  it('gamification copy', () => {
    expect(savingsText(0.2549)).toBe('Você guardou 25% da renda');
    expect(savingsText(null)).toBeNull();
    expect(savingsText(0)).toBeNull();
    expect(streakText(1)).toBe('1 mês no azul');
    expect(streakText(4)).toBe('4 meses no azul');
  });
  it('celebrate fires confetti + toast only on a milestone', () => {
    const fx = { confetti: vi.fn(), toast: vi.fn() };
    celebrate({ milestone: null }, fx);
    celebrate(undefined, fx);
    expect(fx.confetti).not.toHaveBeenCalled();
    celebrate({ milestone: { pct: 20 } }, fx);
    expect(fx.confetti).toHaveBeenCalledOnce();
    expect(fx.toast).toHaveBeenCalledWith('Você passou de 20% da reserva da Espanha!');
  });
});
