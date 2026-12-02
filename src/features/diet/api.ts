import { keepPreviousData, queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import { TRAINING_PROGRESS_KEY } from '../training/api';
import type { DietDay, DietStreak, FoodDto, LogEntry, Meal } from '../../api/types';

const useInvalidateDiet = () => {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: ['diet'] }), qc.invalidateQueries({ queryKey: TRAINING_PROGRESS_KEY })]);
};

export const dietDayQuery = (date: string) => queryOptions({ queryKey: ['diet', 'day', date], queryFn: () => apiFetch<DietDay>(`/diet/days/${date}`) });
export const dietStreakQuery = (month?: string) =>
  queryOptions({ queryKey: ['diet', 'streak', month ?? 'current'], queryFn: () => apiFetch<DietStreak>(`/diet/streak${month ? `?month=${month}` : ''}`) });
export const useDietDay = (date: string) => useQuery({ ...dietDayQuery(date), placeholderData: keepPreviousData });
export const useDietStreak = (month?: string) => useQuery(dietStreakQuery(month));
export const useFoodSearch = (q: string) =>
  useQuery({ queryKey: ['diet', 'foods', q], queryFn: () => apiFetch<FoodDto[]>(`/diet/foods?q=${encodeURIComponent(q)}`), placeholderData: keepPreviousData });

export const useAddLog = () => {
  const inv = useInvalidateDiet();
  return useMutation({ mutationFn: (b: { date: string; meal: Meal; foodId: string; grams?: number; quantity?: number }) =>
    apiFetch<LogEntry>('/diet/logs', { method: 'POST', body: b }), onSuccess: inv });
};
export const useUpdateLog = () => {
  const inv = useInvalidateDiet();
  return useMutation({ mutationFn: ({ id, ...b }: { id: string; grams?: number; quantity?: number; meal?: Meal }) =>
    apiFetch<LogEntry>(`/diet/logs/${id}`, { method: 'PATCH', body: b }), onSuccess: inv });
};
export const useDeleteLog = () => {
  const inv = useInvalidateDiet();
  return useMutation({ mutationFn: (id: string) => apiFetch<void>(`/diet/logs/${id}`, { method: 'DELETE' }), onSuccess: inv });
};
export const useRepeatYesterday = () => {
  const inv = useInvalidateDiet();
  return useMutation({ mutationFn: ({ date, meal }: { date: string; meal: Meal }) =>
    apiFetch<LogEntry[]>(`/diet/days/${date}/meals/${meal}/repeat-yesterday`, { method: 'POST' }), onSuccess: inv });
};
export const useCreateFood = () => {
  const inv = useInvalidateDiet();
  return useMutation({ mutationFn: (b: Omit<FoodDto, 'id' | 'source' | 'category'>) => apiFetch<FoodDto>('/diet/foods', { method: 'POST', body: b }), onSuccess: inv });
};
export const useDietSettings = () => useQuery({ queryKey: ['diet', 'settings'], queryFn: () => apiFetch<{ marginPct: number }>('/diet/settings') });
export const useSaveDietSettings = () => {
  const inv = useInvalidateDiet();
  return useMutation({ mutationFn: (marginPct: number) => apiFetch<{ marginPct: number }>('/diet/settings', { method: 'PUT', body: { marginPct } }), onSuccess: inv });
};
