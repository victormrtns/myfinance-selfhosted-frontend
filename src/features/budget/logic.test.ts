import { describe, it, expect } from 'vitest';
import type { BudgetDto } from '../../api/types';
import { alerts, barWidth, buildBudgetBody, budgetStreakText, closedWithinEvent } from './logic';

const line = (status: BudgetDto['lines'][number]['status']) => ({ categoryId: 'c', name: 'c', color: '#000', amount: '1', spent: '1', pct: 1, status });

describe('budget logic', () => {
  it('barWidth caps at 100 and handles no budget', () => {
    expect([barWidth(null), barWidth(0.5), barWidth(0.8), barWidth(1), barWidth(1.7)]).toEqual([0, 50, 80, 100, 100]);
  });
  it('alerts counts near and over lines', () => {
    expect(alerts({ lines: [line('OK'), line('NEAR'), line('OVER'), line('OVER'), line(null)] } as BudgetDto)).toEqual({ near: 1, over: 2 });
  });
  it('closedWithinEvent only for a month closed within budget', () => {
    expect(closedWithinEvent(undefined)).toBeNull();
    expect(closedWithinEvent({ lastClosed: null })).toBeNull();
    expect(closedWithinEvent({ lastClosed: { month: '2026-11', within: false } })).toBeNull();
    expect(closedWithinEvent({ lastClosed: { month: '2026-11', within: true } })).toBe('budget-month:2026-11');
  });
  it('buildBudgetBody parses pt-BR money; empty = no limit', () => {
    expect(buildBudgetBody({ limit: '3.000,00', lines: { a: '500', b: '', c: '12,5' } })).toEqual({
      body: { limit: '3000.00', lines: [{ categoryId: 'a', amount: '500.00' }, { categoryId: 'c', amount: '12.50' }] },
    });
    expect(buildBudgetBody({ limit: '', lines: {} })).toEqual({ body: { limit: null, lines: [] } });
    expect(buildBudgetBody({ limit: 'abc', lines: {} })).toEqual({ error: 'Teto inválido' });
    expect(buildBudgetBody({ limit: '', lines: { a: '0' } })).toEqual({ error: 'Valor inválido em uma categoria' });
  });
  it('streak text', () => {
    expect(budgetStreakText(1)).toBe('1 mês dentro do orçamento');
    expect(budgetStreakText(3)).toBe('3 meses seguidos dentro do orçamento');
  });
});
