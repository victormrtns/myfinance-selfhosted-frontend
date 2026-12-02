import { FormEvent, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Button, Field, Input, Modal, SegmentedControl } from '../../components/ui';
import { useToastContext } from '../../context/ToastContext';
import type { FoodDto, Meal } from '../../api/types';
import { useAddLog, useFoodSearch } from './api';
import { CustomFoodForm } from './CustomFoodForm';
import { previewKcal, type AmountMode } from './nutrition';

/** Mounted only while open (the page unmounts it on close), so its state resets by itself. */
export function AddFoodSheet({ onClose, date, meal, mealLabel }: { onClose(): void; date: string; meal: Meal; mealLabel: string }) {
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [picked, setPicked] = useState<FoodDto | null>(null);
  const [mode, setMode] = useState<AmountMode>('grams');
  const [amount, setAmount] = useState('100');
  const [creating, setCreating] = useState(false);
  const results = useFoodSearch(debounced);
  const add = useAddLog();
  const toast = useToastContext();

  useEffect(() => { const t = setTimeout(() => setDebounced(q.trim()), 200); return () => clearTimeout(t); }, [q]);

  const pick = (f: FoodDto) => {
    setPicked(f);
    const unit = !!f.unitGrams;
    setMode(unit ? 'units' : 'grams');
    setAmount(unit ? '1' : '100');
  };
  const n = Number(amount.replace(',', '.'));
  const kcal = picked && n > 0 ? previewKcal(picked, mode, n) : null;
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!picked || kcal === null || add.isPending) return;
    add.mutate(
      { date, meal, foodId: picked.id, ...(mode === 'grams' ? { grams: n } : { quantity: n }) },
      { onSuccess: onClose, onError: (err) => toast.error(err.message) },
    );
  };

  return (
    <Modal isOpen onClose={onClose} title={`Adicionar · ${mealLabel}`} dismissible={!add.isPending}>
      {creating ? (
        <CustomFoodForm initialName={q.trim()} onCancel={() => setCreating(false)} onCreated={(f) => { setCreating(false); pick(f); }} />
      ) : !picked ? (
        <div className="space-y-3">
          <Input autoFocus icon={Search} aria-label="Buscar alimento" value={q} onChange={(e) => setQ(e.target.value)} placeholder="arroz, frango, ovo…" />
          {!debounced && !!results.data?.length && <p className="text-xs font-semibold uppercase tracking-wide text-content-tertiary">Recentes</p>}
          {results.isError && <p className="text-sm text-negative">Não deu para buscar. Tente de novo.</p>}
          {debounced && results.data?.length === 0 && <p className="text-sm text-content-secondary">Nada encontrado para “{debounced}”.</p>}
          <ul className="max-h-80 divide-y divide-line-subtle overflow-y-auto">
            {results.data?.map((f) => (
              <li key={f.id}>
                <button type="button" className="flex min-h-11 w-full items-center justify-between gap-3 py-3 text-left" onClick={() => pick(f)}>
                  <span className="min-w-0">{f.name}{f.source === 'CUSTOM' && <span className="ml-2 text-xs font-semibold text-brand">meu</span>}</span>
                  <span className="shrink-0 text-sm tabular-nums text-content-secondary">{Math.round(f.kcal100g)} kcal/100 g</span>
                </button>
              </li>
            ))}
          </ul>
          <Button variant="secondary" fullWidth onClick={() => setCreating(true)}>Não achei · cadastrar alimento</Button>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={save}>
          <p className="font-semibold">{picked.name}</p>
          {picked.unitGrams && (
            <SegmentedControl<AmountMode> label="Medida" fullWidth value={mode} onChange={(v) => { setMode(v); setAmount(v === 'units' ? '1' : '100'); }}
              options={[{ value: 'units', label: picked.unitName ?? 'unidade' }, { value: 'grams', label: 'gramas' }]} />
          )}
          <Field label={mode === 'grams' ? 'Quantidade (g)' : `Quantidade (${picked.unitName ?? 'unidade'})`}>
            <Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <div className="flex gap-2">
            {(mode === 'grams' ? ['50', '100', '150', '200'] : ['1', '2', '3']).map((v) => (
              <Button key={v} variant={amount === v ? 'secondary' : 'tertiary'} size="sm" className="flex-1" onClick={() => setAmount(v)}>{v}{mode === 'grams' ? ' g' : ''}</Button>
            ))}
          </div>
          <p className="font-rounded text-2xl font-bold tabular-nums">{kcal === null ? '—' : `${kcal} kcal`}</p>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setPicked(null)}>Voltar</Button>
            <Button type="submit" className="flex-1" disabled={kcal === null} isLoading={add.isPending}>Adicionar</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
