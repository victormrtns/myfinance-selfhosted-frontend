import { useForm } from 'react-hook-form';
import { Button, Field, Input } from '../../components/ui';
import { useToastContext } from '../../context/ToastContext';
import { useCreateFood } from './api';
import type { FoodDto } from '../../api/types';

type Form = { name: string; kcal100g: string; protein100g: string; carbs100g: string; fat100g: string; unitName: string; unitGrams: string };

export function CustomFoodForm({ initialName, onCreated, onCancel }: { initialName: string; onCreated(f: FoodDto): void; onCancel(): void }) {
  const create = useCreateFood();
  const toast = useToastContext();
  const { register, handleSubmit } = useForm<Form>({ defaultValues: { name: initialName, unitName: '', unitGrams: '' } });
  const submit = (v: Form) => create.mutate({
    name: v.name.trim(), kcal100g: Number(v.kcal100g), protein100g: Number(v.protein100g || 0), carbs100g: Number(v.carbs100g || 0), fat100g: Number(v.fat100g || 0),
    unitName: v.unitName.trim() || null, unitGrams: v.unitGrams ? Number(v.unitGrams) : null,
  }, { onSuccess: onCreated, onError: (e) => toast.error(e.message) });
  return (
    <form className="space-y-3" onSubmit={handleSubmit(submit)}>
      <Field label="Nome"><Input required {...register('name')} /></Field>
      <p className="text-sm text-content-secondary">Valores por 100 g</p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="kcal"><Input type="number" inputMode="decimal" step="0.1" min="0" required {...register('kcal100g')} /></Field>
        <Field label="Proteína (g)"><Input type="number" inputMode="decimal" step="0.1" min="0" {...register('protein100g')} /></Field>
        <Field label="Carboidrato (g)"><Input type="number" inputMode="decimal" step="0.1" min="0" {...register('carbs100g')} /></Field>
        <Field label="Gordura (g)"><Input type="number" inputMode="decimal" step="0.1" min="0" {...register('fat100g')} /></Field>
        <Field label="Unidade (opcional)"><Input placeholder="ex.: scoop" {...register('unitName')} /></Field>
        <Field label="Gramas por unidade"><Input type="number" inputMode="decimal" step="0.1" min="0" {...register('unitGrams')} /></Field>
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" onClick={onCancel}>Voltar</Button>
        <Button type="submit" className="flex-1" isLoading={create.isPending}>Salvar alimento</Button>
      </div>
    </form>
  );
}
