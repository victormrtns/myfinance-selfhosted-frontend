import { Repeat, Trash2 } from 'lucide-react';
import { Button, Card, EmptyState, IconButton, SectionHeader, Switch, useConfirm } from '../../components/ui';
import { formatBRL } from '../../lib/money';
import { formatDay } from '../body/format';
import { useDeleteRecurrence, useRecurrences, useUpdateRecurrence } from './api';
import { frequencyLabel } from './logic';

/** Recurring entries: the daily job (or opening the app) posts each one on its day. */
export function RecurrencesSection({ onNew }: { onNew(): void }) {
  const rules = useRecurrences();
  const update = useUpdateRecurrence();
  const del = useDeleteRecurrence();
  const confirm = useConfirm();
  const remove = async (id: string, description: string) => {
    if (await confirm({ title: `Excluir a recorrência ${description}?`, message: 'Os lançamentos já feitos ficam.', confirmLabel: 'Excluir', tone: 'danger' })) del.mutate(id);
  };

  return (
    <Card className="space-y-3">
      <SectionHeader title="Recorrentes" trailing={<Button size="sm" variant="secondary" className="min-h-[44px]" onClick={onNew}>Nova</Button>} />
      {rules.data?.length === 0 && <EmptyState icon={Repeat} title="Nada recorrente" description="Salário, aluguel, assinaturas: lance uma vez e eles aparecem sozinhos." />}
      <ul className="divide-y divide-line">
        {rules.data?.map((r) => (
          <li key={r.id} className={`flex min-h-[56px] items-center gap-3 py-2 text-sm ${r.paused ? 'opacity-60' : ''}`}>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{r.description}</span>
              <span className="block truncate text-xs text-content-secondary">
                {frequencyLabel(r.frequency)} · {r.accountName} · {r.paused ? 'pausada' : r.nextDate ? `próximo ${formatDay(r.nextDate)}` : 'encerrada'}
              </span>
            </span>
            <span className={`shrink-0 font-semibold tabular-nums ${r.kind === 'INCOME' ? 'text-positive' : ''}`}>{r.kind === 'INCOME' ? '+' : '−'}{formatBRL(r.amount)}</span>
            <Switch checked={!r.paused} label={r.paused ? `Retomar ${r.description}` : `Pausar ${r.description}`}
              disabled={update.isPending && update.variables?.id === r.id} onChange={(on) => update.mutate({ id: r.id, paused: !on })} />
            <IconButton icon={Trash2} label={`Excluir ${r.description}`} onClick={() => remove(r.id, r.description)} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
