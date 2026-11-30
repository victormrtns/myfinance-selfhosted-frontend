import { Plus, Repeat, Trash2 } from 'lucide-react';
import { Button, Card, IconButton } from '../../components/ui';
import { useToastContext } from '../../context/ToastContext';
import type { LogEntry, Meal } from '../../api/types';
import { formatNum } from '../body/format';
import { useDeleteLog, useRepeatYesterday } from './api';

const amountLabel = (e: LogEntry) => (e.quantity ? `${formatNum(e.quantity)} ${e.unitName ?? 'un'}` : `${formatNum(Math.round(e.grams))} g`);

export function MealSection({ date, meal, label, entries, onAdd }: { date: string; meal: Meal; label: string; entries: LogEntry[]; onAdd(): void }) {
  const remove = useDeleteLog();
  const repeat = useRepeatYesterday();
  const toast = useToastContext();
  const onError = (e: Error) => toast.error(e.message);
  const kcal = Math.round(entries.reduce((s, e) => s + e.kcal, 0));
  return (
    <Card className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="min-w-0 font-semibold">{label} <span className="ml-1 text-sm font-normal tabular-nums text-content-secondary">{formatNum(kcal)} kcal</span></h2>
        <div className="flex shrink-0 items-center gap-2">
          {entries.length === 0 && (
            <Button variant="tertiary" size="sm" icon={Repeat} isLoading={repeat.isPending} aria-label={`Repetir ${label} de ontem`}
              onClick={() => repeat.mutate({ date, meal }, { onSuccess: (r) => { if (r.length === 0) toast.error('Nada registrado ontem nesta refeição'); }, onError })}>
              Repetir ontem
            </Button>
          )}
          <IconButton icon={Plus} variant="primary" size="sm" label={`Adicionar em ${label}`} onClick={onAdd} />
        </div>
      </div>
      {entries.map((e) => (
        <div key={e.id} className="flex items-center justify-between gap-2 text-sm">
          <span className="min-w-0">{e.foodName} · <span className="text-content-secondary">{amountLabel(e)}</span></span>
          <span className="flex shrink-0 items-center gap-1 font-medium tabular-nums">{formatNum(Math.round(e.kcal))}
            <IconButton icon={Trash2} label={`Remover ${e.foodName}`} size="sm" disabled={remove.isPending} onClick={() => remove.mutate(e.id, { onError })} />
          </span>
        </div>
      ))}
    </Card>
  );
}
