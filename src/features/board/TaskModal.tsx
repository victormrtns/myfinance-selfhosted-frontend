import { useState } from 'react';
import { Button, ErrorState, Modal, Skeleton, Textarea } from '../../components/ui';
import type { TaskStatus } from '../../api/types';
import { useAddComment, useSprints, useTask, useUpdateTask } from './api';
import { COLUMNS, DIFFICULTY_LABEL, PRIORITY_LABEL } from './labels';

export function TaskModal({ id, onClose }: { id: string; onClose(): void }) {
  const task = useTask(id);
  const sprints = useSprints();
  const update = useUpdateTask();
  const comment = useAddComment();
  const [body, setBody] = useState('');
  const t = task.data;
  return (
    <Modal isOpen size="lg" onClose={onClose} title={t ? `${t.code ? `${t.code} · ` : ''}${t.title}` : 'Carregando…'}>
      {task.isError && !t && <ErrorState title="Não deu para carregar a task" onRetry={() => task.refetch()} retryLabel="Tentar de novo" />}
      {task.isLoading && <Skeleton className="h-40" />}
      {t && (
        <div className="space-y-4">
          <p className="text-sm text-content-secondary">{t.epic} · {DIFFICULTY_LABEL[t.difficulty]} · {PRIORITY_LABEL[t.priority]}</p>
          {t.description && <p className="whitespace-pre-line text-sm">{t.description}</p>}
          <label className="block text-sm font-semibold">Coluna
            <select className="mt-1 block w-full rounded-lg border border-line-control bg-surface p-2 font-normal" value={t.status}
              onChange={(e) => update.mutate({ id, status: e.target.value as TaskStatus })}>
              {COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">Sprint
            <select className="mt-1 block w-full rounded-lg border border-line-control bg-surface p-2 font-normal" value={t.sprintId ?? ''}
              onChange={(e) => update.mutate({ id, sprintId: e.target.value || null })}>
              <option value="">Sem sprint (backlog)</option>
              {sprints.data?.filter((s) => s.status !== 'DONE' || s.id === t.sprintId).map((s) => (
                <option key={s.id} value={s.id}>Sprint {s.number} · {s.name}</option>
              ))}
            </select>
          </label>
          {t.acceptance.length > 0 && (
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold">Critérios de aceite</legend>
              {t.acceptance.map((a, i) => (
                <label key={i} className="flex items-start gap-2 text-sm">
                  <input type="checkbox" checked={a.done} className="mt-1"
                    onChange={() => update.mutate({ id, acceptance: t.acceptance.map((x, j) => (j === i ? { ...x, done: !x.done } : x)) })} />
                  {a.text}
                </label>
              ))}
            </fieldset>
          )}
          <section className="space-y-2">
            <h3 className="text-sm font-semibold">Comentários</h3>
            {t.comments.map((c) => (
              <div key={c.id} className="rounded-lg bg-surface-sunken p-2 text-sm">
                <p className="text-xs font-semibold text-content-secondary">{c.author === 'CLAUDE' ? 'Claude' : 'Você'} · {new Date(c.createdAt).toLocaleString('pt-BR')}</p>
                <p className="whitespace-pre-line">{c.body}</p>
              </div>
            ))}
            <Textarea aria-label="Novo comentário" value={body} onChange={(e) => setBody(e.target.value)} />
            {(update.isError || comment.isError) && <p role="alert" className="text-sm text-negative">Não deu para salvar. Tente de novo.</p>}
            <Button size="sm" disabled={!body.trim()} isLoading={comment.isPending}
              onClick={() => comment.mutate({ id, body: body.trim() }, { onSuccess: () => setBody('') })}>Comentar</Button>
          </section>
        </div>
      )}
    </Modal>
  );
}
