import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import type { CheckIn } from '../../api/types';
import type { BodySummary, WeighIn, WeighInInput } from './types';

export type CheckInInput = Omit<CheckIn, 'id'>;

const useInvalidate = () => {
  const qc = useQueryClient();
  return () => Promise.all([
    qc.invalidateQueries({ queryKey: ['body'] }),
    qc.invalidateQueries({ queryKey: ['diet'] }), // kcal target feeds the diet day and streak
    qc.invalidateQueries({ queryKey: ['goals'] }), // the WEIGHT goal reads the weight series
  ]);
};

export const useBodySummary = () => useQuery({ queryKey: ['body', 'summary'], queryFn: () => apiFetch<BodySummary>('/body/summary') });
export const useCheckIns = () => useQuery({ queryKey: ['body', 'check-ins'], queryFn: () => apiFetch<CheckIn[]>('/body/check-ins') });

export const useCreateCheckIn = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (b: CheckInInput) => apiFetch<CheckIn>('/body/check-ins', { method: 'POST', body: b }), onSuccess: invalidate });
};
export const useUpdateCheckIn = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: ({ id, ...b }: Partial<CheckInInput> & { id: string }) => apiFetch<CheckIn>(`/body/check-ins/${id}`, { method: 'PATCH', body: b }), onSuccess: invalidate });
};
export const useDeleteCheckIn = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: string) => apiFetch<void>(`/body/check-ins/${id}`, { method: 'DELETE' }), onSuccess: invalidate });
};

export const useWeighIns = () => useQuery({ queryKey: ['body', 'weigh-ins'], queryFn: () => apiFetch<WeighIn[]>('/body/weigh-ins') });
export const useSaveWeighIn = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: ({ date, ...b }: WeighInInput) => apiFetch<WeighIn>(`/body/weigh-ins/${date}`, { method: 'PUT', body: b }), onSuccess: invalidate });
};
export const useDeleteWeighIn = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (date: string) => apiFetch<void>(`/body/weigh-ins/${date}`, { method: 'DELETE' }), onSuccess: invalidate });
};
