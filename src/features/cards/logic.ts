import type { InvoiceDto, InvoiceStatus } from '../../api/types';
import type { Tone } from '../../components/ui';

const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/** Same rule as the backend: a purchase on or before the closing day (clamped to the month) falls on that month's invoice, after it on the next. */
export function invoiceMonthFor(day: string, closingDay: number): string {
  const [y, m, d] = day.split('-').map(Number);
  if (d <= Math.min(closingDay, daysInMonth(y, m))) return day.slice(0, 7);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
}

export const STATUS_CHIP: Record<InvoiceStatus, { label: string; tone: Tone }> = {
  OPEN: { label: 'Aberta', tone: 'info' },
  CLOSED: { label: 'Fechada', tone: 'brand' },
  PAID: { label: 'Paga', tone: 'positive' },
  PARTIAL: { label: 'Parcial', tone: 'warning' },
  OVERDUE: { label: 'Vencida', tone: 'negative' },
};

/** Money as the inputs show it ("1.234,56"). */
export const toMoneyInput = (amount: string) => Number(amount).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** The pay modal starts with what is left to pay. */
export const paymentDefault = (inv: Pick<InvoiceDto, 'amountDue'>) => toMoneyInput(inv.amountDue);

/** "Paga em dia" only when this payment settles what is left, on or before the due day (a partial payment is not "paga"). */
export const paidOnTime = (date: string, amount: string, inv: Pick<InvoiceDto, 'dueDate' | 'amountDue'>) =>
  date <= inv.dueDate && Number(amount) >= Number(inv.amountDue);
