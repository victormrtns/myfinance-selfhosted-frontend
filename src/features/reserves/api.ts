import { useMutation, useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import type { Milestone, ReserveDto, ReserveMoveDto } from '../../api/types';
import { useInvalidateMoney as useInvalidate } from '../transactions/api';

export type MoveInput = { date: string; kind: ReserveMoveDto['kind']; amount: string; note: string | null; accountId?: string };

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
