import type { BudgetDto, BudgetStatus } from '../../api/types';
import { parseMoneyInput } from '../../lib/money';

export const STATUS: Record<BudgetStatus, { label: string; bar: string; text: string }> = {
  OK: { label: 'No azul', bar: 'bg-positive', text: 'text-positive' },
  NEAR: { label: 'Perto do limite', bar: 'bg-warning', text: 'text-warning' },
  OVER: { label: 'Estourado', bar: 'bg-negative', text: 'text-negative' },
};

/** Bar width in %, capped at 100 (an overrun shows full and red). */
export const barWidth = (pct: number | null) => (pct === null ? 0 : Math.min(100, Math.max(0, Math.round(pct * 100))));

export const budgetStreakText = (n: number) => (n === 1 ? '1 mês dentro do orçamento' : `${n} meses seguidos dentro do orçamento`);

/** Lines worth a heads-up on the panel: near or over. */
export const alerts = (b: BudgetDto) => ({
  near: b.lines.filter((l) => l.status === 'NEAR').length,
  over: b.lines.filter((l) => l.status === 'OVER').length,
});

/** The confetti event for the last closed month, if it closed within the budget. */
export const closedWithinEvent = (b: Pick<BudgetDto, 'lastClosed'> | undefined) =>
  b?.lastClosed?.within ? `budget-month:${b.lastClosed.month}` : null;

export type BudgetForm = { limit: string; lines: Record<string, string> };

/** Form (pt-BR money, empty = no limit) → PUT body, or the first problem. */
export function buildBudgetBody(f: BudgetForm): { body: { limit: string | null; lines: { categoryId: string; amount: string }[] } } | { error: string } {
  const limit = f.limit.trim() ? parseMoneyInput(f.limit) : null;
  if (f.limit.trim() && !limit) return { error: 'Teto inválido' };
  const lines: { categoryId: string; amount: string }[] = [];
  for (const [categoryId, raw] of Object.entries(f.lines)) {
    if (!raw.trim()) continue;
    const amount = parseMoneyInput(raw);
    if (!amount) return { error: 'Valor inválido em uma categoria' };
    lines.push({ categoryId, amount });
  }
  return { body: { limit, lines } };
}
