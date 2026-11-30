import { Card, EmptyState, ErrorState, Skeleton } from '../../components/ui';
import type { Difficulty } from '../../api/types';
import { useSprintHistory } from './api';
import { DIFFICULTY_CLASS, DIFFICULTY_LABEL, sprintRange } from './labels';

const LEVELS: Difficulty[] = ['FACIL', 'MEDIO', 'DIFICIL'];

export function SprintHistory() {
  const history = useSprintHistory();
  if (history.isError && !history.data) return <ErrorState title="Não deu para carregar o histórico" onRetry={() => history.refetch()} retryLabel="Tentar de novo" />;
  if (!history.data) return <Skeleton className="h-40" />;
  if (!history.data.length) return <EmptyState title="Nenhuma sprint encerrada ainda" description="Encerre a sprint ativa para ela aparecer aqui." />;
  return (
    <div className="space-y-3">
      {history.data.map(({ sprint, delivered, tasks }) => (
        <Card key={sprint.id} className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-semibold">Sprint {sprint.number} · {sprint.name}</p>
            <p className="text-sm text-content-secondary">{sprintRange(sprint.startDate, sprint.endDate)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {LEVELS.map((d) => (
              <span key={d} className={`rounded-full px-2 py-0.5 text-xs font-semibold ${DIFFICULTY_CLASS[d]}`}>{delivered[d]} {DIFFICULTY_LABEL[d]}</span>
            ))}
            <span className="text-xs text-content-secondary">{delivered.total} entregues</span>
          </div>
          <ul className="list-disc pl-5 text-sm">
            {tasks.map((t) => <li key={t.id}>{t.code ? `${t.code} · ` : ''}{t.title}</li>)}
          </ul>
        </Card>
      ))}
    </div>
  );
}
