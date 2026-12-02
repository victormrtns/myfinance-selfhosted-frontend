import type { Difficulty, Priority, TaskDto, TaskStatus } from '../../api/types';

export const COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: 'BACKLOG', label: 'Backlog' }, { id: 'TODO', label: 'A fazer' }, { id: 'DOING', label: 'Fazendo' },
  { id: 'REVIEW', label: 'Revisão' }, { id: 'DONE', label: 'Feito' },
];
export const DIFFICULTY_LABEL: Record<Difficulty, string> = { FACIL: 'Fácil', MEDIO: 'Médio', DIFICIL: 'Difícil' };
export const DIFFICULTY_CLASS: Record<Difficulty, string> = {
  FACIL: 'bg-positive-soft text-positive', MEDIO: 'bg-gold/20 text-content', DIFICIL: 'bg-negative-soft text-negative-on-soft',
};
export const PRIORITY_LABEL: Record<Priority, string> = { BAIXA: 'Baixa', MEDIA: 'Média', ALTA: 'Alta', CRITICA: 'Crítica' };

/** "1 a 7 de dezembro" from two YYYY-MM-DD days. */
export function sprintRange(start: string, end: string): string {
  const day = (s: string) => Number(s.slice(8, 10));
  const month = (s: string) => new Date(`${s.slice(0, 10)}T00:00:00Z`).toLocaleDateString('pt-BR', { month: 'long', timeZone: 'UTC' });
  return month(start) === month(end)
    ? `${day(start)} a ${day(end)} de ${month(end)}`
    : `${day(start)} de ${month(start)} a ${day(end)} de ${month(end)}`;
}

export const PRIORITY_RANK: Record<Priority, number> = { CRITICA: 0, ALTA: 1, MEDIA: 2, BAIXA: 3 };
/** Prioritized backlog: higher priority first, then the manual order. */
export const backlogOrder = (a: Pick<TaskDto, 'priority' | 'order'>, b: Pick<TaskDto, 'priority' | 'order'>) =>
  PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.order - b.order;
