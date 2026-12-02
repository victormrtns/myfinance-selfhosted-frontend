import { useState, type FormEvent } from 'react';
import { Button, Field, Input, Modal, SegmentedControl, useConfirm, DatePicker } from '../../components/ui';
import { ApiError } from '../../api/client';
import type { GoalAggregation, GoalDto } from '../../api/types';
import { todayLocal } from '../../lib/dates';
import { parseDecimalInput } from '../../lib/money';
import { useCreateGoal, useDeleteGoal, useUpdateGoal, type GoalInput } from './api';


/** No `goal`: create a CUSTOM goal. With `goal`: edit it (fixed goals keep unit and aggregation). */
export function GoalFormModal({ goal, onClose }: { goal?: GoalDto; onClose(): void }) {
  const create = useCreateGoal();
  const update = useUpdateGoal();
  const remove = useDeleteGoal();
  const confirm = useConfirm();
  const isCustom = !goal || goal.kind === 'CUSTOM';
  const [f, setF] = useState({
    title: goal?.title ?? '', unit: goal?.unit ?? '', target: goal ? String(goal.target).replace('.', ',') : '',
    startValue: String(goal?.startValue ?? 0).replace('.', ','), startDate: goal?.startDate ?? todayLocal(),
    deadline: goal?.deadline ?? '', deadlineMax: goal?.deadlineMax ?? '',
    aggregation: (goal?.aggregation ?? 'SUM') as GoalAggregation,
  });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const target = parseDecimalInput(f.target);
  const startValue = parseDecimalInput(f.startValue);
  const valid = f.title.trim() && f.unit.trim() && f.deadline && target >= 0 && Number.isFinite(startValue);
  const busy = create.isPending || update.isPending || remove.isPending;
  const err = create.error ?? update.error ?? remove.error;
  const error = err instanceof ApiError && err.code === 'BAD_REQUEST' ? err.message : err ? 'Confira os campos e tente de novo.' : null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    const body: GoalInput = {
      title: f.title.trim(), target, startValue, startDate: f.startDate, deadline: f.deadline, deadlineMax: f.deadlineMax || null,
      ...(isCustom && { unit: f.unit.trim(), aggregation: f.aggregation }),
    };
    if (goal) update.mutate({ id: goal.id, ...body }, { onSuccess: onClose });
    else create.mutate(body, { onSuccess: onClose });
  };

  return (
    <Modal isOpen onClose={onClose} title={goal ? `Editar ${goal.title}` : 'Nova meta'} dismissible={!busy}>
      <form className="space-y-4" onSubmit={submit}>
        <Field label="Título"><Input value={f.title} onChange={set('title')} maxLength={80} required /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Alvo"><Input inputMode="decimal" value={f.target} onChange={set('target')} required /></Field>
          <Field label="Unidade" hint={isCustom ? 'livros, km, cm…' : undefined}>
            <Input value={f.unit} onChange={set('unit')} maxLength={20} disabled={!isCustom} required />
          </Field>
          <Field label="Valor inicial"><Input inputMode="decimal" value={f.startValue} onChange={set('startValue')} /></Field>
          <Field label="Início"><DatePicker value={f.startDate} onChange={(v) => setF({ ...f, startDate: v })} /></Field>
          <Field label="Prazo (ideal)"><DatePicker value={f.deadline} min={f.startDate} onChange={(v) => setF({ ...f, deadline: v })} /></Field>
          <Field label="Data limite" hint="Opcional"><DatePicker value={f.deadlineMax} min={f.deadline || f.startDate} clearable onChange={(v) => setF({ ...f, deadlineMax: v })} /></Field>
        </div>
        {isCustom && (
          <SegmentedControl label="Como o progresso conta" fullWidth value={f.aggregation} onChange={(v) => setF({ ...f, aggregation: v })}
            options={[{ value: 'SUM', label: 'Somar registros' }, { value: 'LAST', label: 'Último valor' }]} />
        )}
        {error && <p role="alert" className="text-sm text-negative">{error}</p>}
        <Button type="submit" fullWidth isLoading={create.isPending || update.isPending} disabled={!valid}>Salvar</Button>
        {goal && isCustom && (
          <Button type="button" variant="destructive" fullWidth isLoading={remove.isPending}
            onClick={async () => { if (await confirm({ title: 'Apagar esta meta?', message: 'Todos os registros dela também serão apagados.', confirmLabel: 'Apagar', tone: 'danger' })) remove.mutate(goal.id, { onSuccess: onClose }); }}>
            Apagar meta
          </Button>
        )}
      </form>
    </Modal>
  );
}
