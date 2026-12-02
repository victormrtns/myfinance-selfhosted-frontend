import { useMemo, useState } from 'react';
import { DndContext, MouseSensor, TouchSensor, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { ErrorState, SegmentedControl, Skeleton } from '../../components/ui';
import type { TaskDto, TaskStatus } from '../../api/types';
import { useSprints, useTasks, useUpdateTask } from './api';
import { COLUMNS, backlogOrder, sprintRange } from './labels';
import { SprintControls } from './SprintControls';
import { SprintHistory } from './SprintHistory';
import { orderBetween } from './reorder';
import { TaskCard } from './TaskCard';
import { TaskModal } from './TaskModal';

function Column({ id, label, tasks, onOpen }: { id: TaskStatus; label: string; tasks: TaskDto[]; onOpen(id: string): void }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <section ref={setNodeRef} aria-label={label}
      className={`flex min-h-32 w-72 shrink-0 flex-col gap-2 rounded-2xl bg-surface-sunken p-3 xl:w-auto xl:min-w-0 xl:flex-1 ${isOver ? 'ring-2 ring-brand' : ''}`}>
      <h2 className="flex justify-between px-1 text-sm font-bold">{label}<span className="text-content-secondary">{tasks.length}</span></h2>
      {tasks.map((t) => <TaskCard key={t.id} task={t} onOpen={() => onOpen(t.id)} />)}
    </section>
  );
}

export default function BoardPage() {
  const sprints = useSprints();
  const active = sprints.data?.find((s) => s.status === 'ACTIVE');
  const [scope, setScope] = useState<'sprint' | 'all' | 'history'>('sprint');
  const tasks = useTasks(scope === 'sprint' ? active?.id : undefined);
  const update = useUpdateTask();
  const [open, setOpen] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  );

  const byColumn = useMemo(() => {
    const m = new Map<TaskStatus, TaskDto[]>(COLUMNS.map((c) => [c.id, []]));
    for (const t of tasks.data ?? []) m.get(t.status)?.push(t);
    for (const [status, list] of m) list.sort(status === 'BACKLOG' ? backlogOrder : (a, b) => a.order - b.order);
    return m;
  }, [tasks.data]);

  const onDragEnd = (e: DragEndEvent) => {
    const to = e.over?.id as TaskStatus | undefined;
    const task = e.active.data.current?.task as TaskDto | undefined;
    if (!to || !task || task.status === to) return;
    const target = byColumn.get(to) ?? [];
    update.mutate({ id: task.id, status: to, order: orderBetween(target[target.length - 1]?.order, undefined) });
  };

  const total = tasks.data?.length ?? 0;
  const done = byColumn.get('DONE')?.length ?? 0;
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-[15rem] flex-1 space-y-1">{/* min width: on phones the title wraps above the controls instead of shrinking to one word per line */}
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            {active ? `Sprint ${active.number} · ${sprintRange(active.startDate, active.endDate)}` : 'Sem sprint ativa'}
          </p>
          <h1 className="text-2xl font-bold">{active?.name ?? 'Board'}</h1>
          <p className="text-sm text-content-secondary">{done} de {total} tasks feitas</p>
          <div className="h-2 max-w-md rounded-full bg-surface-sunken" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Tasks feitas">
            <div className="h-2 rounded-full bg-positive" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <SegmentedControl label="Escopo" size="sm" value={scope} onChange={setScope}
          options={[{ value: 'sprint', label: 'Sprint' }, { value: 'all', label: 'Tudo' }, { value: 'history', label: 'Histórico' }]} />
        {sprints.data && <SprintControls sprints={sprints.data} />}
      </div>
      {update.isError && <p role="alert" className="text-sm text-negative">Não deu para mover a task. Tente de novo.</p>}
      {scope === 'history' ? <SprintHistory /> : tasks.isError && !tasks.data ? (
        <ErrorState title="Não deu para carregar o board" onRetry={() => tasks.refetch()} retryLabel="Tentar de novo" />
      ) : !tasks.data ? <Skeleton className="h-64" /> : (
        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <div className="-mx-4 flex items-start gap-3 overflow-x-auto px-4 pb-4">
            {/* Sprint tasks start in A fazer, so an empty Backlog would only push the cards off a phone screen. */}
            {COLUMNS.filter((c) => scope === 'all' || c.id !== 'BACKLOG' || byColumn.get(c.id)?.length).map((c) => <Column key={c.id} id={c.id} label={c.label} tasks={byColumn.get(c.id) ?? []} onOpen={setOpen} />)}
          </div>
        </DndContext>
      )}
      <p className="text-xs text-content-secondary">Claude move os cards até Revisão. Só você move de Revisão para Feito.</p>
      {open && <TaskModal id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
