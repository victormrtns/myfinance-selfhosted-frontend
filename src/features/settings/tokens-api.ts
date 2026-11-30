import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import type { TokenDto } from '../../api/types';

export const useTokens = () => useQuery({ queryKey: ['tokens'], queryFn: () => apiFetch<TokenDto[]>('/board/tokens') });
export const useCreateToken = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (label: string) => apiFetch<{ id: string; label: string; token: string }>('/board/tokens', { method: 'POST', body: { label } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tokens'] }) });
};
export const useRevokeToken = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => apiFetch<void>(`/board/tokens/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tokens'] }) });
};
