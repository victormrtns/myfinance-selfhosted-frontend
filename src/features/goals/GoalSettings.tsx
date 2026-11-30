import { useState } from 'react';
import { Button, Card, SectionHeader, Skeleton } from '../../components/ui';
import type { GoalDto } from '../../api/types';
import { formatDay } from '../body/format';
import { useGoals } from './api';
import { formatGoalValue } from './format';
import { GoalFormModal } from './GoalFormModal';

export function GoalSettings() {
  const goals = useGoals();
  const [editing, setEditing] = useState<GoalDto | null>(null);
  return (
    <Card className="space-y-3">
      <SectionHeader title="Metas" />
      <p className="text-sm text-content-secondary">Alvos, prazos e valores iniciais. Metas fixas não podem ser apagadas.</p>
      {!goals.data ? <Skeleton className="h-24" /> : (
        <ul className="divide-y divide-line">
          {goals.data.goals.map((g) => (
            <li key={g.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="min-w-0">
                <span className="font-medium">{g.title}</span>
                <span className="block text-content-secondary">{formatGoalValue(g.target, g.unit)} até {formatDay(g.deadline)}{g.deadlineMax ? ` (limite ${formatDay(g.deadlineMax)})` : ''}</span>
              </span>
              <Button size="sm" variant="ghost" onClick={() => setEditing(g)}>Editar</Button>
            </li>
          ))}
        </ul>
      )}
      {editing && <GoalFormModal goal={editing} onClose={() => setEditing(null)} />}
    </Card>
  );
}
