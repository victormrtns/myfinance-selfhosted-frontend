import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';

export type TrainingType = 'JIU' | 'GYM';
export type TrainingSession = { id: string; date: string; type: TrainingType; durationMin: number | null; note: string | null };
export type TrainingCounts = Record<TrainingType, number>;
export type TrainingSummary = {
  year: TrainingCounts; month: TrainingCounts; week: TrainingCounts; target: number; weeklyStreak: number; bestWeeklyStreak: number;
};

export type ProgressWeek = { start: string; jiu: number; gym: number; minutes: number; weightKg: number | null; dietPct: number | null };
export type ProgressMonth = { month: string; trainings: number; minutes: number; dietPct: number | null; weightChangeKg: number | null };
export type TrainingProgress = {
  weeks: ProgressWeek[];
  month: ProgressMonth;
  prevMonth: ProgressMonth;
  summary: { since: string; kgLost: number | null; trainings: number; dietPct: number | null; fatPct: number | null; fatChangePct: number | null };
  goodWeeks: { goodAvgKg: number; otherAvgKg: number; goodWeeks: number; otherWeeks: number } | null;
  records: { week: { start: string; trainings: number } | null; month: { month: string; trainings: number } | null };
};
/** Weigh-in, check-in and diet mutations invalidate this key too (training ones hit it via ['training']). */
export const TRAINING_PROGRESS_KEY = ['training', 'progress'] as const;

const useInvalidate = () => {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: ['training'] }), qc.invalidateQueries({ queryKey: ['goals'] })]);
};

export const useTrainingSummary = () =>
  useQuery({ queryKey: ['training', 'summary'], queryFn: () => apiFetch<TrainingSummary>('/training/summary') });
export const useTrainingProgress = () =>
  useQuery({ queryKey: TRAINING_PROGRESS_KEY, queryFn: () => apiFetch<TrainingProgress>('/training/progress?weeks=12') });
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
