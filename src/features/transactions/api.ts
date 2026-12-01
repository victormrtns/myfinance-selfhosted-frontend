import { useCallback } from 'react';
import { keepPreviousData, queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, apiFetch } from '../../api/client';
import type { AccountDto, AccountType, CategoryDto, CategoryKind, Milestone, RecurrenceDto, SummaryDto, TransactionDto } from '../../api/types';
import { useConfetti } from '../../context/ConfettiContext';
import { useToastContext } from '../../context/ToastContext';
import { celebrate, type RecurrenceBody, type TxBody } from './logic';

/** Any money write can move balances, the month summary and budget, the Spain reserve and its goal, and card debts/invoices. */
export const useInvalidateMoney = () => {
  const qc = useQueryClient();
  return () => Promise.all(['accounts', 'transactions', 'summary', 'budget', 'reserves', 'goals', 'cards', 'debts', 'invoices', 'recurrences'].map((k) => qc.invalidateQueries({ queryKey: [k] })));
};

/** Business-rule errors (409/422) carry a message for the user; anything else gets the fallback. */
export const apiMessage = (e: unknown, fallback: string) =>
  e instanceof ApiError && (e.status === 409 || e.status === 422) ? e.message : e ? fallback : null;

export const useCelebrate = () => {
  const { showConfetti } = useConfetti();
  const toast = useToastContext();
  return useCallback((res?: { milestone?: Milestone }) => celebrate(res, { confetti: showConfetti, toast: toast.success }), [showConfetti, toast]);
};

export const useAccounts = () => useQuery({ queryKey: ['accounts'], queryFn: () => apiFetch<AccountDto[]>('/accounts') });
export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: () => apiFetch<CategoryDto[]>('/categories') });
export const transactionsQuery = (month: string) =>
  queryOptions({ queryKey: ['transactions', month], queryFn: () => apiFetch<TransactionDto[]>(`/transactions?month=${month}`) });
export const summaryQuery = (month: string) =>
  queryOptions({ queryKey: ['summary', month], queryFn: () => apiFetch<SummaryDto>(`/transactions/summary?month=${month}`) });
// keepPreviousData: switching months keeps the old list on screen instead of flashing a skeleton.
export const useTransactions = (month: string) => useQuery({ ...transactionsQuery(month), placeholderData: keepPreviousData });
export const useSummary = (month: string) => useQuery({ ...summaryQuery(month), placeholderData: keepPreviousData });

export const useMoneyMutation = <V, R>(fn: (v: V) => Promise<R>) => {
  const invalidate = useInvalidateMoney();
  return useMutation({ mutationFn: fn, onSuccess: invalidate });
};

export const useCreateTx = () => useMoneyMutation((b: TxBody) => apiFetch<TransactionDto & { milestone?: Milestone }>('/transactions', { method: 'POST', body: b }));
export const useUpdateTx = () => useMoneyMutation(({ id, ...b }: Partial<TxBody> & { id: string }) => apiFetch<TransactionDto>(`/transactions/${id}`, { method: 'PATCH', body: b }));
export const useDeleteTx = () => useMoneyMutation((id: string) => apiFetch<void>(`/transactions/${id}`, { method: 'DELETE' }));

export const useCreateAccount = () => useMoneyMutation((b: { name: string; type?: AccountType; initialBalance?: string }) => apiFetch<AccountDto>('/accounts', { method: 'POST', body: b }));
export const useUpdateAccount = () => useMoneyMutation(({ id, ...b }: { id: string; name?: string; archived?: boolean }) => apiFetch<AccountDto>(`/accounts/${id}`, { method: 'PATCH', body: b }));

const useCategoryMutation = <V, R>(fn: (v: V) => Promise<R>) => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => Promise.all(['categories', 'transactions', 'summary', 'budget'].map((k) => qc.invalidateQueries({ queryKey: [k] }))) });
};
export const useCreateCategory = () => useCategoryMutation((b: { name: string; kind: CategoryKind; color?: string }) => apiFetch<CategoryDto>('/categories', { method: 'POST', body: b }));
export const useUpdateCategory = () => useCategoryMutation(({ id, ...b }: { id: string; name?: string; color?: string; archived?: boolean }) => apiFetch<CategoryDto>(`/categories/${id}`, { method: 'PATCH', body: b }));

export const useRecurrences = () => useQuery({ queryKey: ['recurrences'], queryFn: () => apiFetch<RecurrenceDto[]>('/recurrences') });
// Creating/resuming posts what is already due, so they touch the money keys too.
export const useCreateRecurrence = () => useMoneyMutation((b: RecurrenceBody) => apiFetch<RecurrenceDto>('/recurrences', { method: 'POST', body: b }));
export const useUpdateRecurrence = () => useMoneyMutation(({ id, ...b }: { id: string; paused?: boolean }) => apiFetch<RecurrenceDto>(`/recurrences/${id}`, { method: 'PATCH', body: b }));
export const useDeleteRecurrence = () => useMoneyMutation((id: string) => apiFetch<void>(`/recurrences/${id}`, { method: 'DELETE' }));
