import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import type { CheckIn } from '../../api/types';
import { TRAINING_PROGRESS_KEY } from '../training/api';
import type { BodySummary, WeighIn, WeighInInput } from './types';

export type CheckInInput = Omit<CheckIn, 'id'>;

const useInvalidate = () => {
  const qc = useQueryClient();
  return () => Promise.all([
    qc.invalidateQueries({ queryKey: ['body'] }),
    qc.invalidateQueries({ queryKey: ['diet'] }), // kcal target feeds the diet day and streak
    qc.invalidateQueries({ queryKey: ['goals'] }), // the WEIGHT goal reads the weight series
    qc.invalidateQueries({ queryKey: TRAINING_PROGRESS_KEY }), // weight line and diet % of the training progress
  ]);
};

export const bodySummaryQuery = queryOptions({ queryKey: ['body', 'summary'], queryFn: () => apiFetch<BodySummary>('/body/summary') });
/** Applies `fn` to the cached weigh-in list now; returns a rollback. */
const useOptimisticWeighIns = () => {
  const qc = useQueryClient();
  return async (fn: (list: WeighIn[]) => WeighIn[]) => {
    await qc.cancelQueries({ queryKey: weighInsQuery.queryKey });
    const prev = qc.getQueryData(weighInsQuery.queryKey);
    if (prev) qc.setQueryData(weighInsQuery.queryKey, fn(prev));
    return () => qc.setQueryData(weighInsQuery.queryKey, prev);
  };
};

export const useBodySummary = () => useQuery(bodySummaryQuery);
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

export const weighInsQuery = queryOptions({ queryKey: ['body', 'weigh-ins'], queryFn: () => apiFetch<WeighIn[]>('/body/weigh-ins') });
export const useWeighIns = () => useQuery(weighInsQuery);
export const useSaveWeighIn = () => {
  const invalidate = useInvalidate();
  const optimistic = useOptimisticWeighIns();
  return useMutation({
    mutationFn: ({ date, ...b }: WeighInInput) => apiFetch<WeighIn>(`/body/weigh-ins/${date}`, { method: 'PUT', body: b }),
    onMutate: (v) => optimistic((list) => [{ id: `tmp-${v.date}`, note: null, ...v }, ...list.filter((w) => w.date !== v.date)]
      .sort((a, b) => b.date.localeCompare(a.date))),
    onError: (_e, _v, rollback) => rollback?.(),
    onSettled: invalidate,
  });
};
export const useDeleteWeighIn = () => {
  const invalidate = useInvalidate();
  const optimistic = useOptimisticWeighIns();
  return useMutation({
    mutationFn: (date: string) => apiFetch<void>(`/body/weigh-ins/${date}`, { method: 'DELETE' }),
    onMutate: (date) => optimistic((list) => list.filter((w) => w.date !== date)),
    onError: (_e, _v, rollback) => rollback?.(),
    onSettled: invalidate,
  });
};
