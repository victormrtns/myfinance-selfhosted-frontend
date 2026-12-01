import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';

export type ContributionStatus = 'BELOW' | 'AT' | 'ABOVE';
export type ContributionMonth = { month: string; total: string; reserveBrl: string; eurBrl: string; btcBrl: string };
export type ContributionSummary = {
  min: string; minIsSuggested: boolean; months: ContributionMonth[];
  current: { month: string; total: string; vsMin: string; vsPrevMonth: string | null; vsAvg3: string | null; incomePct: number | null; status: ContributionStatus };
  avg12: string; streakAtMin: number; bestStreakAtMin: number; recordMonth: { month: string; total: string } | null; stale: boolean;
};
export type ContributionSettings = { min: string | null; suggested: string };

// Under ['reserves'] so every money write (useInvalidateMoney) refreshes them; BTC writes refetch on the next mount.
export const useContributions = () =>
  useQuery({ queryKey: ['reserves', 'contributions'], queryFn: () => apiFetch<ContributionSummary>('/contributions/summary') });
export const useContributionSettings = () =>
  useQuery({ queryKey: ['reserves', 'contributions', 'settings'], queryFn: () => apiFetch<ContributionSettings>('/contributions/settings') });
export const useSetMinContribution = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (min: string | null) => apiFetch<ContributionSettings>('/contributions/settings', { method: 'PUT', body: { min } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reserves', 'contributions'] }),
  });
};
