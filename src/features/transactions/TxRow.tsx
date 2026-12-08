import { ArrowLeftRight, CreditCard, PiggyBank, Receipt } from 'lucide-react';
import type { TransactionDto } from '../../api/types';
import { formatBRL } from '../../lib/money';
import { monthLabel } from '../goals/format';
import { txTitle } from './logic';

/** Where the money came from/went: the card for card rows, else the account (null-safe for old/odd rows). */
export const sourceLabel = (t: TransactionDto) => t.cardName ?? t.accountName ?? '';
const join = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(' · ');
/** "fatura de jan" when a card row counts in another month than its date's (bought after closing). */
export const invoiceTag = (t: TransactionDto) =>
  t.bookingMonth && t.bookingMonth !== t.date.slice(0, 7) ? `fatura de ${monthLabel(t.bookingMonth).slice(0, 3).toLowerCase()}` : null;

export function TxRow({ t, reserveName, onOpen }: { t: TransactionDto; reserveName: string; onOpen(): void }) {
  const reserve = t.kind === 'RESERVE';
  const payment = t.kind === 'CARD_PAYMENT';
  const transfer = t.kind === 'TRANSFER';
  const onCard = !!t.cardId && !payment;
  const sign = t.kind === 'INCOME' ? '+' : t.kind === 'EXPENSE' || payment ? '−' : '';
  const title = payment ? join('Pagamento da fatura', t.cardName) : transfer && t.description !== 'Transferência' ? join('Transferência', t.description) : txTitle(t);
  const subtitle = transfer
    ? `${t.accountName ?? ''} → ${t.toAccountName ?? ''}`
    : reserve && t.reserveKind === 'FX_BUY'
    ? join('Euros', t.accountName)
    : reserve
    ? join(`${t.description === reserveName ? '' : `${reserveName} · `}${t.reserveKind === 'WITHDRAW' ? 'retirada' : 'depósito'}`, t.accountName)
    : payment
      ? join(t.accountName, 'toque para desfazer')
      : join(t.categoryName ?? 'Sem categoria', sourceLabel(t), invoiceTag(t));
  return (
    <li>
      <button type="button" onClick={onOpen}
        className={`flex min-h-[56px] w-full items-center gap-3 rounded-xl px-2 py-2 text-left text-sm hover:bg-surface-sunken ${reserve ? 'bg-gold/10' : payment ? 'bg-info/10' : ''}`}>
        {reserve
          ? <PiggyBank className="h-5 w-5 shrink-0 text-gold" aria-hidden />
          : payment
            ? <Receipt className="h-5 w-5 shrink-0 text-info" aria-hidden />
            : transfer
            ? <ArrowLeftRight className="h-5 w-5 shrink-0 text-content-secondary" aria-hidden />
            : <span className="mx-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-line" style={t.categoryColor ? { backgroundColor: t.categoryColor } : undefined} aria-hidden />}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{title}</span>
          <span className="flex items-center gap-1 truncate text-xs text-content-secondary">
            {onCard && <CreditCard className="h-3 w-3 shrink-0" aria-label="Cartão" />}
            <span className="truncate">{subtitle}</span>
          </span>
        </span>
        <span className={`shrink-0 font-semibold tabular-nums ${reserve ? 'text-gold-text' : payment ? 'text-info-on-soft' : t.kind === 'INCOME' ? 'text-positive' : ''}`}>{sign}{formatBRL(t.amount)}</span>
      </button>
    </li>
  );
}
