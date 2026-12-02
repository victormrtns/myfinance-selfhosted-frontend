import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import type { CardDto, DebtsDto, InvoiceDetailDto, InvoiceDto, TransactionDto } from '../../api/types';
import { useConfirm } from '../../components/ui';
import { useToastContext } from '../../context/ToastContext';
import { formatBRL } from '../../lib/money';
import { apiMessage, useDeleteTx, useMoneyMutation } from '../transactions/api';

export type CardInput = { name: string; closingDay: number; dueDay: number; limit: string | null; initialDebt: string };
export type PaymentInput = { cardId: string; month: string; fromAccountId: string; amount: string; date: string; note?: string };

export const useCards = () => useQuery({ queryKey: ['cards'], queryFn: () => apiFetch<CardDto[]>('/cards') });
export const useDebts = () => useQuery({ queryKey: ['debts'], queryFn: () => apiFetch<DebtsDto>('/debts') });
export const useInvoices = (cardId: string) =>
  useQuery({ queryKey: ['invoices', cardId], queryFn: () => apiFetch<InvoiceDto[]>(`/cards/${cardId}/invoices`) });
export const useInvoice = (cardId: string, month: string | undefined) =>
  useQuery({ queryKey: ['invoices', cardId, month], queryFn: () => apiFetch<InvoiceDetailDto>(`/cards/${cardId}/invoices/${month}`), enabled: !!month });

// Card writes go through the money invalidation: a new closing day moves purchases between invoices.
export const useCreateCard = () => useMoneyMutation((b: CardInput) => apiFetch<CardDto>('/cards', { method: 'POST', body: b }));
export const useUpdateCard = () =>
  useMoneyMutation(({ id, ...b }: Partial<CardInput> & { id: string; archived?: boolean }) => apiFetch<CardDto>(`/cards/${id}`, { method: 'PATCH', body: b }));
export const usePayInvoice = () =>
  useMoneyMutation(({ cardId, month, ...b }: PaymentInput) =>
    apiFetch<TransactionDto>(`/cards/${cardId}/invoices/${month}/payments`, { method: 'POST', body: b }));

/** CARD_PAYMENT rows are not editable: tapping one offers to undo (delete) it. */
export const useUndoPayment = () => {
  const del = useDeleteTx();
  const confirm = useConfirm();
  const toast = useToastContext();
  return async (t: TransactionDto) => {
    if (!await confirm({ title: 'Desfazer pagamento?', message: `${formatBRL(t.amount)} volta para ${t.accountName ?? 'a conta'} e para a dívida do ${t.cardName ?? 'cartão'}.`, confirmLabel: 'Desfazer pagamento', tone: 'danger' })) return;
    del.mutate(t.id, { onSuccess: () => toast.success('Pagamento desfeito'), onError: (e) => toast.error(apiMessage(e, 'Não deu para desfazer. Tente de novo.') ?? '') });
  };
};
