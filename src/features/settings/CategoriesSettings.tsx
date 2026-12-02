import { useState, type FormEvent } from 'react';
import { Button, Card, Field, Input, SectionHeader, SegmentedControl, Skeleton, usePrompt } from '../../components/ui';
import type { CategoryKind } from '../../api/types';
import { apiMessage, useCategories, useCreateCategory, useUpdateCategory } from '../transactions/api';

const swatch = 'h-11 w-11 shrink-0 cursor-pointer rounded-lg border border-line-control bg-transparent p-1';

export function CategoriesSettings() {
  const cats = useCategories();
  const create = useCreateCategory();
  const update = useUpdateCategory();
  const prompt = usePrompt();
  const [kind, setKind] = useState<CategoryKind>('EXPENSE');
  const [name, setName] = useState('');
  const [color, setColor] = useState('#6B6B78') // gray-500; a hex because <input type="color"> needs one;
  const list = (cats.data ?? []).filter((c) => c.kind === kind).sort((a, b) => Number(a.archived) - Number(b.archived));
  const error = apiMessage(create.error ?? update.error, 'Não deu para salvar. Tente de novo.');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) create.mutate({ name: name.trim(), kind, color: color.toUpperCase() }, { onSuccess: () => setName('') });
  };

  return (
    <Card className="space-y-3">
      <SectionHeader title="Categorias" />
      <SegmentedControl label="Tipo de categoria" fullWidth value={kind} onChange={setKind}
        options={[{ value: 'EXPENSE', label: 'Despesas' }, { value: 'INCOME', label: 'Receitas' }]} />
      {!cats.data && <Skeleton className="h-24" />}
      <ul className="divide-y divide-line">
        {list.map((c) => (
          <li key={c.id} className={`flex min-h-[44px] items-center gap-3 py-1.5 text-sm ${c.archived ? 'opacity-60' : ''}`}>
            <input type="color" aria-label={`Cor de ${c.name}`} className={swatch} defaultValue={c.color}
              onBlur={(e) => e.target.value.toUpperCase() !== c.color.toUpperCase() && update.mutate({ id: c.id, color: e.target.value.toUpperCase() })} />
            <button type="button" className="min-h-[44px] min-w-0 flex-1 truncate text-left font-medium" title="Renomear"
              onClick={async () => { const n = (await prompt({ title: 'Renomear categoria', label: 'Novo nome', defaultValue: c.name, confirmLabel: 'Salvar' }))?.trim(); if (n && n !== c.name) update.mutate({ id: c.id, name: n }); }}>
              {c.name}
            </button>
            <Button size="sm" variant="ghost" className="min-h-[44px]" onClick={() => update.mutate({ id: c.id, archived: !c.archived })}>
              {c.archived ? 'Reativar' : 'Arquivar'}
            </Button>
          </li>
        ))}
      </ul>
      <form className="flex items-end gap-2" onSubmit={submit}>
        <input type="color" aria-label="Cor da nova categoria" className={swatch} value={color} onChange={(e) => setColor(e.target.value)} />
        <Field label="Nova categoria" className="min-w-0 flex-1">
          <Input value={name} maxLength={40} placeholder={kind === 'EXPENSE' ? 'Ex.: Pets' : 'Ex.: Bônus'} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Button type="submit" isLoading={create.isPending} disabled={!name.trim()}>Criar</Button>
      </form>
      {error && <p role="alert" className="text-sm text-negative">{error}</p>}
    </Card>
  );
}
