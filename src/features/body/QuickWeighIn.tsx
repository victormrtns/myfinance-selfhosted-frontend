import { useState, type FormEvent } from 'react';
import { Flame } from 'lucide-react';
import { Badge, Button, Card, Field, Input } from '../../components/ui';
import { todayLocal } from '../../lib/dates';
import { useToastContext } from '../../context/ToastContext';
import { useSaveWeighIn } from './api';
import { parseWeight, streakLabel, weeklyLabel } from './format';
import type { BodySummary } from './types';

export function QuickWeighIn({ summary }: { summary: BodySummary }) {
  const save = useSaveWeighIn();
  const toast = useToastContext();
  const [weight, setWeight] = useState('');
  const [date, setDate] = useState(todayLocal);
  const [fasting, setFasting] = useState(true);
  const [error, setError] = useState<string>();
  const streak = streakLabel(summary.weeklyStreak);
  const done = Math.min(summary.weighInsThisWeek, summary.weeklyTarget);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const weightKg = parseWeight(weight);
    if (weightKg === null) return setError('Informe um peso entre 30 e 300 kg');
    setError(undefined);
    save.mutate({ date, weightKg, fasting }, {
      onSuccess: () => { setWeight(''); setDate(todayLocal()); toast.success('Peso registrado'); },
      onError: (err) => toast.error(err.message),
    });
  };

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-bold">Registrar peso</h2>
          <p className="text-sm text-content-secondary">{weeklyLabel(summary.weighInsThisWeek, summary.weeklyTarget)}</p>
        </div>
        {streak && <Badge tone="warning" icon={Flame}>{streak}</Badge>}
      </div>
      <div className="flex gap-1.5" role="progressbar" aria-label="Pesagens esta semana"
        aria-valuemin={0} aria-valuemax={summary.weeklyTarget} aria-valuenow={done}>
        {Array.from({ length: summary.weeklyTarget }, (_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-full ${i < done ? 'bg-positive' : 'bg-surface-sunken'}`} />
        ))}
      </div>
      <form className="space-y-3" onSubmit={submit} noValidate>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Peso" error={error}>
            <Input inputMode="decimal" placeholder="82,4" suffix="kg" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </Field>
          <Field label="Data">
            <Input type="date" value={date} max={todayLocal()} onChange={(e) => setDate(e.target.value)} />
          </Field>
        </div>
        <label className="flex min-h-11 items-center gap-3 text-[15px]">
          <input type="checkbox" className="h-5 w-5 accent-brand" checked={fasting} onChange={(e) => setFasting(e.target.checked)} />
          Em jejum
        </label>
        <Button type="submit" fullWidth isLoading={save.isPending}>{save.isPending ? 'Salvando…' : 'Salvar peso'}</Button>
      </form>
    </Card>
  );
}
