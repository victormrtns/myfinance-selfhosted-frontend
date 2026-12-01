import { useMutation, useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import type { FxSummaryDto, Milestone, ReserveDto, ReserveMoveDto } from '../../api/types';
import { useInvalidateMoney as useInvalidate } from '../transactions/api';

export type MoveInput = { date: string; kind: 'DEPOSIT' | 'WITHDRAW'; amount: string; note: string | null; accountId?: string };

export const useReserves = () => useQuery({ queryKey: ['reserves'], queryFn: () => apiFetch<ReserveDto[]>('/reserves') });
export const useMoves = (reserveId?: string) =>
  useQuery({ queryKey: ['reserves', reserveId, 'moves'], queryFn: () => apiFetch<ReserveMoveDto[]>(`/reserves/${reserveId}/moves`), enabled: !!reserveId });
export const useAddMove = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ reserveId, ...b }: MoveInput & { reserveId: string }) => apiFetch<ReserveMoveDto & { milestone: Milestone }>(`/reserves/${reserveId}/moves`, { method: 'POST', body: b }),
    onSuccess: invalidate,
  });
};
export const useDeleteMove = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ reserveId, moveId }: { reserveId: string; moveId: string }) => apiFetch<void>(`/reserves/${reserveId}/moves/${moveId}`, { method: 'DELETE' }),
    onSuccess: invalidate,
  });
};

export type FxBuyInput = {
  eurId: string; date: string; eurAmount: string; brlAmount: string; source: 'BRL_RESERVE' | 'EXTERNAL';
  fromReserveId?: string; accountId?: string; note: string | null;
};
// Under ['reserves'], so every money write (useInvalidateMoney) refreshes them too.
export const useFxSummary = () => useQuery({ queryKey: ['reserves', 'fx'], queryFn: () => apiFetch<FxSummaryDto>('/reserves/fx/summary') });
export const useReservesSummary = () => useQuery({ queryKey: ['reserves', 'summary'], queryFn: () => apiFetch<{ monthlyDepositStreak: number }>('/reserves/summary') });
export const useCreateEurReserve = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: () => apiFetch<ReserveDto>('/reserves/eur', { method: 'POST' }), onSuccess: invalidate });
};
export const useFxBuy = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ eurId, ...b }: FxBuyInput) => apiFetch<ReserveMoveDto & { milestone: Milestone; firstBuy: boolean }>(`/reserves/${eurId}/fx-buy`, { method: 'POST', body: b }),
    onSuccess: invalidate,
  });
};
