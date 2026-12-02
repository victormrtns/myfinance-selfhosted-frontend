import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import type { GoalAggregation, GoalDto, GoalEntryDto, GoalsResponse, SettingsDto } from '../../api/types';

export type GoalInput = {
  title: string; target: number; unit?: string; startDate?: string; deadline: string;
  deadlineMax?: string | null; startValue?: number; aggregation?: GoalAggregation;
};

const useInvalidate = () => {
  const qc = useQueryClient();
  return () => Promise.all([
    qc.invalidateQueries({ queryKey: ['goals'] }),
    qc.invalidateQueries({ queryKey: ['body'] }), // the WEIGHT goal feeds the body summary
    qc.invalidateQueries({ queryKey: ['reserves'] }),
  ]);
};

export const goalsQuery = queryOptions({ queryKey: ['goals'], queryFn: () => apiFetch<GoalsResponse>('/goals') });
export const useGoals = () => useQuery(goalsQuery);
export const useCreateGoal = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (b: GoalInput) => apiFetch<GoalDto>('/goals', { method: 'POST', body: b }), onSuccess: invalidate });
};
export const useUpdateGoal = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: ({ id, ...b }: Partial<GoalInput> & { id: string }) => apiFetch<GoalDto>(`/goals/${id}`, { method: 'PATCH', body: b }), onSuccess: invalidate });
};
export const useDeleteGoal = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: string) => apiFetch<void>(`/goals/${id}`, { method: 'DELETE' }), onSuccess: invalidate });
};

export const useGoalEntries = (goalId: string) =>
  useQuery({ queryKey: ['goals', goalId, 'entries'], queryFn: () => apiFetch<GoalEntryDto[]>(`/goals/${goalId}/entries`) });
export const useAddEntry = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ goalId, ...b }: { goalId: string; date: string; value: number; note: string | null }) =>
      apiFetch<GoalEntryDto>(`/goals/${goalId}/entries`, { method: 'POST', body: b }),
    onSuccess: invalidate,
  });
};
export const useDeleteEntry = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ goalId, entryId }: { goalId: string; entryId: string }) => apiFetch<void>(`/goals/${goalId}/entries/${entryId}`, { method: 'DELETE' }),
    onSuccess: invalidate,
  });
};

export const settingsQuery = queryOptions({ queryKey: ['settings'], queryFn: () => apiFetch<SettingsDto>('/settings') });
export const useSettings = () => useQuery(settingsQuery);
export const useSaveSettings = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (spainDate: string) => apiFetch<SettingsDto>('/settings', { method: 'PUT', body: { spainDate } }),
    onSuccess: (data) => qc.setQueryData(['settings'], data),
  });
};
