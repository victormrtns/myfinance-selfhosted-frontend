import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';

export type TrainingType = 'JIU' | 'GYM';
export type TrainingSession = { id: string; date: string; type: TrainingType; durationMin: number | null; note: string | null };
export type TrainingCounts = Record<TrainingType, number>;
export type TrainingSummary = {
  year: TrainingCounts; month: TrainingCounts; week: TrainingCounts; target: number; weeklyStreak: number; bestWeeklyStreak: number;
};

const useInvalidate = () => {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: ['training'] }), qc.invalidateQueries({ queryKey: ['goals'] })]);
};

export const useTrainingSummary = () =>
  useQuery({ queryKey: ['training', 'summary'], queryFn: () => apiFetch<TrainingSummary>('/training/summary') });
export const useTrainingSessions = (from: string, to: string) =>
  useQuery({ queryKey: ['training', 'list', from, to], queryFn: () => apiFetch<TrainingSession[]>(`/training?from=${from}&to=${to}`) });

export const useAddTraining = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (b: { date: string; type: TrainingType }) => apiFetch<TrainingSession>('/training', { method: 'POST', body: b }),
    onSuccess: invalidate,
  });
};
export const useUpdateTraining = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, ...b }: { id: string; durationMin: number | null; note: string | null }) =>
      apiFetch<TrainingSession>(`/training/${id}`, { method: 'PATCH', body: b }),
    onSuccess: invalidate,
  });
};
export const useDeleteTraining = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: string) => apiFetch<void>(`/training/${id}`, { method: 'DELETE' }), onSuccess: invalidate });
};
