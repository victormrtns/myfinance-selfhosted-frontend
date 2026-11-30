import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import type { CommentDto, SprintDto, TaskDto } from '../../api/types';

export type TaskDetail = TaskDto & { comments: CommentDto[] };

export const useTasks = (sprintId?: string) =>
  useQuery({ queryKey: ['board', 'tasks', sprintId ?? 'all'], queryFn: () => apiFetch<TaskDto[]>(`/board/tasks${sprintId ? `?sprintId=${sprintId}` : ''}`), refetchInterval: 30_000 });
export const useTask = (id: string | null) =>
  useQuery({ queryKey: ['board', 'task', id], queryFn: () => apiFetch<TaskDetail>(`/board/tasks/${id}`), enabled: !!id });
export const useSprints = () => useQuery({ queryKey: ['board', 'sprints'], queryFn: () => apiFetch<SprintDto[]>('/board/sprints') });

export const useUpdateTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...b }: Partial<TaskDto> & { id: string }) => apiFetch<TaskDto>(`/board/tasks/${id}`, { method: 'PATCH', body: b }),
    // Optimistic: lists roll back from the snapshot; the open task is simply refetched on settle.
    onMutate: async ({ id, ...b }) => {
      await qc.cancelQueries({ queryKey: ['board'] });
      const snapshots = qc.getQueriesData<TaskDto[]>({ queryKey: ['board', 'tasks'] });
      for (const [key, list] of snapshots) qc.setQueryData(key, list?.map((t) => (t.id === id ? { ...t, ...b } : t)));
      qc.setQueryData<TaskDetail>(['board', 'task', id], (t) => t && { ...t, ...b });
      return { snapshots };
    },
    onError: (_e, _v, ctx) => ctx?.snapshots.forEach(([key, list]) => qc.setQueryData(key, list)),
    onSettled: () => qc.invalidateQueries({ queryKey: ['board'] }),
  });
};
export const useAddComment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) => apiFetch<CommentDto>(`/board/tasks/${id}/comments`, { method: 'POST', body: { body } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['board'] }),
  });
};
