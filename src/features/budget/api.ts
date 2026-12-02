import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import type { BudgetDto } from '../../api/types';

export type BudgetBody = { limit: string | null; lines: { categoryId: string; amount: string }[] };

export const useBudget = (month: string) =>
  useQuery({ queryKey: ['budget', month], queryFn: () => apiFetch<BudgetDto>(`/budget?month=${month}`), placeholderData: keepPreviousData });

export const usePutBudget = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ month, ...b }: BudgetBody & { month: string }) => apiFetch<BudgetDto>(`/budget/${month}`, { method: 'PUT', body: b }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budget'] }), // later months may copy this one
  });
};
