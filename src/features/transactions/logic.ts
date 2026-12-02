import type { CategoryDto, Milestone, RecurrenceFrequency, TransactionDto, TxKind } from '../../api/types';
import { parseMoneyInput } from '../../lib/money';
import { monthLabel } from '../goals/format';

export const shiftMonth = (month: string, n: number): string => {
  const d = new Date(`${month}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
};
export const monthTitle = (month: string) => `${monthLabel(month)} ${month.slice(0, 4)}`;

/** The list comes newest first; keeps that order and starts a group at each new day. */
export function groupByDay(txs: TransactionDto[]): { day: string; items: TransactionDto[] }[] {
  const groups: { day: string; items: TransactionDto[] }[] = [];
  for (const t of txs) {
    const last = groups[groups.length - 1];
    if (last?.day === t.date) last.items.push(t);
    else groups.push({ day: t.date, items: [t] });
  }
  return groups;
}

/** Categories offered in the modal: active ones of the entry's kind; reserve moves and transfers have none. */
export const categoriesFor = (cats: CategoryDto[], kind: TxKind) =>
  kind === 'RESERVE' || kind === 'TRANSFER' ? [] : cats.filter((c) => c.kind === kind && !c.archived);

export type TxForm = {
  kind: TxKind; reserveKind: 'DEPOSIT' | 'WITHDRAW'; amount: string; accountId: string;
  categoryId: string; date: string; description: string;
  /** Expense = purchase, income = refund on a card. Absent on old callers = account. */
  payWith?: 'ACCOUNT' | 'CARD'; cardId?: string;
  /** TRANSFER: destination account (accountId = origin). */
  toAccountId?: string;
  /** Card purchase only: number of installments (1 = à vista). */
  installments?: number;
  /** New income/expense only: save as a recurrence instead of a single entry. */
  repeat?: 'NONE' | RecurrenceFrequency;
};
/** Exactly one of accountId / cardId. */
export type TxBody = {
  kind: TxKind; amount: string; accountId?: string; cardId?: string; date: string; description?: string;
  categoryId?: string | null; reserveId?: string; reserveKind?: 'DEPOSIT' | 'WITHDRAW'; toAccountId?: string; installments?: number;
};

/** Form → POST body, or the first problem to show. */
export function buildTxBody(f: TxForm, reserveId?: string): { body: TxBody } | { error: string } {
  const amount = parseMoneyInput(f.amount);
  if (!amount) return { error: 'Valor inválido' };
  const card = (f.kind === 'INCOME' || f.kind === 'EXPENSE') && f.payWith === 'CARD';
  if (card && !f.cardId) return { error: 'Escolha o cartão' };
  if (!card && !f.accountId) return { error: 'Escolha a conta' };
  if (!f.date) return { error: 'Informe a data' };
  const description = f.description.trim();
  if (f.kind === 'RESERVE') {
    if (!reserveId) return { error: 'Reserva não encontrada' };
    return { body: { kind: 'RESERVE', amount, accountId: f.accountId, date: f.date, reserveId, reserveKind: f.reserveKind, ...(description && { description }) } };
  }
  if (f.kind === 'TRANSFER') {
    if (!f.toAccountId) return { error: 'Escolha a conta de destino' };
    if (f.toAccountId === f.accountId) return { error: 'Escolha contas diferentes' };
    return { body: { kind: 'TRANSFER', amount, accountId: f.accountId, toAccountId: f.toAccountId, date: f.date, ...(description && { description }) } };
  }
  if (!description) return { error: 'Informe a descrição' };
  const source = card ? { cardId: f.cardId } : { accountId: f.accountId };
  const installments = card && f.kind === 'EXPENSE' && (f.installments ?? 1) > 1 ? { installments: f.installments } : {};
  return { body: { kind: f.kind, amount, ...source, date: f.date, description, categoryId: f.categoryId || null, ...installments } };
}

/** "Notebook 3/10" for an installment, the plain description otherwise. */
export const txTitle = (t: Pick<TransactionDto, 'description' | 'installmentNumber' | 'installmentCount'>) =>
  t.installmentCount ? `${t.description} ${t.installmentNumber}/${t.installmentCount}` : t.description;

/** Each installment in cents, the leftover cents on the first (same split as the API). */
export function splitInstallments(amount: string, n: number): string[] {
  const cents = Math.round(Number(amount) * 100);
  const base = Math.floor(cents / n);
  return Array.from({ length: n }, (_, i) => ((i === 0 ? cents - base * (n - 1) : base) / 100).toFixed(2));
}

export type RecurrenceBody = {
  kind: 'INCOME' | 'EXPENSE'; amount: string; accountId?: string; cardId?: string; description: string; categoryId: string | null;
  frequency: RecurrenceFrequency; startDate: string;
};
/** A built income/expense body → the recurrence starting on its date. */
export const toRecurrenceBody = (b: TxBody, frequency: RecurrenceFrequency): RecurrenceBody => ({
  kind: b.kind as 'INCOME' | 'EXPENSE', amount: b.amount, ...(b.cardId ? { cardId: b.cardId } : { accountId: b.accountId }),
  description: b.description ?? '', categoryId: b.categoryId ?? null, frequency, startDate: b.date,
});
export const frequencyLabel = (f: RecurrenceFrequency) => (f === 'MONTHLY' ? 'Todo mês' : 'Toda semana');

export const savingsText = (rate: number | null) =>
  rate === null || rate <= 0 ? null : `Você guardou ${Math.round(rate * 100)}% da renda`;
export const streakText = (n: number) => (n === 1 ? '1 mês no azul' : `${n} meses no azul`);
export const milestoneMessage = (pct: number) => `Você passou de ${pct}% da reserva da Espanha!`;

/** Confetti + toast when a response says a reserve milestone was crossed. */
export function celebrate(res: { milestone?: Milestone } | undefined, fx: { confetti(): void; toast(msg: string): void }) {
  if (!res?.milestone) return;
  fx.confetti();
  fx.toast(milestoneMessage(res.milestone.pct));
}

