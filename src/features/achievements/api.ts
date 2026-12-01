import { useMutation, useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';

export type Tier = 'BRONZE' | 'PRATA' | 'OURO' | 'LENDARIA';
export type Achievement = {
  code: string; group: string; tier: Tier; glyph: string; name: string; rule: string;
  unlockedAt: string | null; seenAt: string | null;
  progress: { current: number; target: number } | null;
  /** false = no data source yet ("em breve"). */
  available: boolean;
  /** Times earned: months for a `repeatable` (monthly) medal, else 0 or 1. */
  count: number;
  repeatable: boolean;
  /** A surprise: while locked the API sends "???" for the name, "?" for the glyph and no rule. */
  secret: boolean;
};

// Every successful mutation invalidates ['achievements'] (see lib/queryClient), so both lists follow any write.
export const useAchievements = () =>
  useQuery({ queryKey: ['achievements', 'all'], queryFn: () => apiFetch<Achievement[]>('/achievements') });

/** Unlocked medals the user has not been shown yet, in catalog order (for the "new medal" modal, A-02). */
export const useUnseenAchievements = () =>
  useQuery({ queryKey: ['achievements', 'unseen'], queryFn: () => apiFetch<Achievement[]>('/achievements/unseen') });

export const useMarkAchievementsSeen = () =>
  useMutation({ mutationFn: (codes: string[]) => apiFetch<{ seen: number }>('/achievements/seen', { method: 'POST', body: { codes } }) });
