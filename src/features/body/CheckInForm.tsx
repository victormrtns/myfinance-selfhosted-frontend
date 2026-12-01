import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Field, Input, Textarea, DatePicker } from '../../components/ui';
import { todayLocal } from '../../lib/dates';
import type { CheckInInput } from './api';

const optNum = z.preprocess((v) => (v === '' || v === null ? null : Number(v)), z.number().positive().nullable());
const schema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Informe a data'),
  weightKg: z.coerce.number().positive('Informe o peso'),
  bodyFatPct: optNum,
  basalKcal: optNum,
  kcalTarget: z.coerce.number().int().positive('Informe a meta de kcal'),
  notes: z.string().max(2000).nullable().transform((v) => v || null),
});

export function CheckInForm({ initial, onSubmit, busy }: { initial?: Partial<CheckInInput>; onSubmit(v: CheckInInput): void; busy?: boolean }) {
  const { register, control, handleSubmit, formState: { errors } } = useForm<CheckInInput>({
    resolver: zodResolver(schema) as never,
    defaultValues: { date: todayLocal(), notes: null, bodyFatPct: null, basalKcal: null, ...initial },
  });
  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Data" error={errors.date?.message}><Controller control={control} name="date" render={({ field }) => <DatePicker value={field.value} onChange={field.onChange} />} /></Field>
        <Field label="Peso (kg)" error={errors.weightKg?.message}><Input inputMode="decimal" step="0.1" type="number" {...register('weightKg')} /></Field>
        <Field label="% gordura"><Input inputMode="decimal" step="0.1" type="number" {...register('bodyFatPct')} /></Field>
        <Field label="Basal (kcal)"><Input inputMode="numeric" type="number" {...register('basalKcal')} /></Field>
      </div>
      <Field label="Meta diária de kcal" hint="A que a nutricionista passou" error={errors.kcalTarget?.message}>
        <Input inputMode="numeric" type="number" {...register('kcalTarget')} />
      </Field>
      <Field label="Notas"><Textarea {...register('notes')} /></Field>
      <Button type="submit" fullWidth isLoading={busy}>{busy ? 'Salvando…' : 'Salvar consulta'}</Button>
    </form>
  );
}
