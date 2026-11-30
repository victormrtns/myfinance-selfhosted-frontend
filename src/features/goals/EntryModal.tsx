import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { Button, Field, Input, Modal, Skeleton } from '../../components/ui';
import type { GoalDto } from '../../api/types';
import { todayLocal } from '../../lib/dates';
import { formatDay } from '../body/format';
import { useAddEntry, useDeleteEntry, useGoalEntries } from './api';
import { formatGoalValue } from './format';
import { parseDecimalInput } from '../../lib/money';

export function EntryModal({ goal, onClose }: { goal: GoalDto; onClose(): void }) {
  const entries = useGoalEntries(goal.id);
  const add = useAddEntry();
  const del = useDeleteEntry();
  const [date, setDate] = useState(todayLocal());
  const [value, setValue] = useState('');
  const [note, setNote] = useState('');
  const v = parseDecimalInput(value);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(v)) return;
    add.mutate({ goalId: goal.id, date, value: v, note: note.trim() || null }, { onSuccess: () => { setValue(''); setNote(''); } });
  };

  return (
    <Modal isOpen onClose={onClose} title={goal.title} description={goal.aggregation === 'SUM' ? 'Cada registro soma ao total.' : 'O registro mais recente é o valor atual.'}>
      <form className="space-y-3" onSubmit={submit}>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Data"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></Field>
          <Field label={goal.aggregation === 'SUM' ? `Quanto somar (${goal.unit})` : `Valor (${goal.unit})`}>
            <Input inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} required />
          </Field>
        </div>
        <Field label="Nota"><Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} /></Field>
        {add.isError && <p role="alert" className="text-sm text-negative">Não deu para salvar. Tente de novo.</p>}
        <Button type="submit" fullWidth isLoading={add.isPending} disabled={!Number.isFinite(v)}>Registrar</Button>
      </form>
      <ul className="mt-4 divide-y divide-line">
        {!entries.data && <Skeleton className="h-16" />}
        {entries.data?.map((e) => (
          <li key={e.id} className="flex items-center gap-3 py-2 text-sm">
            <span className="flex-1">{formatDay(e.date)}{e.note ? ` · ${e.note}` : ''}</span>
            <span className="font-semibold">{formatGoalValue(e.value, goal.unit, true)}</span>
            <Button size="sm" variant="ghost" aria-label="Apagar registro" onClick={() => del.mutate({ goalId: goal.id, entryId: e.id })}>
              <Trash2 className="h-4 w-4" aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
