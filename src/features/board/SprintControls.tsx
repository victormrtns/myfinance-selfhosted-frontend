import { useState, type FormEvent } from 'react';
import { Button, Field, Input, Modal, DatePicker, useConfirm } from '../../components/ui';
import type { SprintDto } from '../../api/types';
import { addDays, todayLocal } from '../../lib/dates';
import { useCreateSprint, useSprintAction, useTasks } from './api';

function NewSprintModal({ next, onClose }: { next: number; onClose(): void }) {
  const create = useCreateSprint();
  const [f, setF] = useState({ name: '', goal: '', startDate: todayLocal(), endDate: addDays(todayLocal(), 6) });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    create.mutate({ number: next, name: f.name.trim(), goal: f.goal.trim() || null, startDate: f.startDate, endDate: f.endDate }, { onSuccess: onClose });
  };
  return (
    <Modal isOpen onClose={onClose} title={`Nova sprint ${next}`} dismissible={!create.isPending}>
      <form className="space-y-4" onSubmit={submit}>
        <Field label="Nome"><Input value={f.name} onChange={set('name')} maxLength={120} required /></Field>
        <Field label="Objetivo"><Input value={f.goal} onChange={set('goal')} maxLength={500} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Início"><DatePicker value={f.startDate} onChange={(v) => setF({ ...f, startDate: v })} /></Field>
          <Field label="Fim"><DatePicker value={f.endDate} min={f.startDate} onChange={(v) => setF({ ...f, endDate: v })} /></Field>
        </div>
        {create.isError && <p role="alert" className="text-sm text-negative">{create.error.message}</p>}
        <Button type="submit" fullWidth isLoading={create.isPending} disabled={!f.name.trim()}>Criar sprint</Button>
      </form>
    </Modal>
  );
}

export function SprintControls({ sprints }: { sprints: SprintDto[] }) {
  const action = useSprintAction();
  const confirm = useConfirm();
  const [creating, setCreating] = useState(false);
  const active = sprints.find((s) => s.status === 'ACTIVE');
  const planned = sprints.filter((s) => s.status === 'PLANNED');
  const tasks = useTasks(active?.id);
  const next = Math.max(0, ...sprints.map((s) => s.number)) + 1;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {active ? (
        <Button size="sm" variant="secondary" onClick={async () => {
          const list = tasks.data ?? [];
          const review = list.filter((t) => t.status === 'REVIEW').length;
          const back = list.filter((t) => t.status !== 'DONE' && t.status !== 'REVIEW').length;
          const ok = await confirm({
            title: `Encerrar a sprint ${active.number}?`,
            message: `${review} ${review === 1 ? 'card em Revisão continua' : 'cards em Revisão continuam'} nesta sprint; ${back} ${back === 1 ? 'volta' : 'voltam'} ao Backlog.`,
            confirmLabel: 'Encerrar',
          });
          if (ok) action.mutate({ id: active.id, action: 'close' });
        }}>Encerrar sprint</Button>
      ) : planned.map((s) => (
        <Button key={s.id} size="sm" isLoading={action.isPending && action.variables?.id === s.id}
          onClick={() => action.mutate({ id: s.id, action: 'start' })}>Iniciar sprint {s.number}</Button>
      ))}
      <Button size="sm" variant="ghost" onClick={() => setCreating(true)}>Nova sprint</Button>
      {action.isError && <p role="alert" className="w-full text-sm text-negative">{action.error.message}</p>}
      {creating && <NewSprintModal next={next} onClose={() => setCreating(false)} />}
    </div>
  );
}
