import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button, Card, EmptyState, ErrorState, Modal, SectionHeader, Skeleton } from '../../components/ui';
import { useBodySummary, useCheckIns, useCreateCheckIn, useDeleteCheckIn } from './api';
import { CheckInForm } from './CheckInForm';
import { WeightChart } from './WeightChart';
import { formatDay, formatKg, formatNum, formatPace } from './format';
import { useToastContext } from '../../context/ToastContext';

export default function BodyPage() {
  const summary = useBodySummary();
  const checkIns = useCheckIns();
  const create = useCreateCheckIn();
  const remove = useDeleteCheckIn();
  const toast = useToastContext();
  const [open, setOpen] = useState(false);

  if (summary.isLoading) return <Skeleton className="h-64" />;
  if (summary.isError || !summary.data) return <ErrorState title="Não deu para carregar" onRetry={() => summary.refetch()} retryLabel="Tentar de novo" />;
  const s = summary.data;
  const l = s.latest;
  const details = l && [
    l.bodyFatPct != null && `${formatNum(l.bodyFatPct)}% gordura`,
    l.basalKcal != null && `basal ${formatNum(l.basalKcal)} kcal`,
    `meta ${formatNum(l.kcalTarget)} kcal/dia`,
  ].filter(Boolean).join(' · ');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Corpo</h1>
        <Button icon={Plus} onClick={() => setOpen(true)}>Nova consulta</Button>
      </div>

      <Card className="space-y-2">
        <p className="text-sm text-content-secondary">Peso · meta {formatKg(s.goal.targetKg)} até {formatDay(s.goal.deadline)}</p>
        <p className="text-[40px] leading-none font-bold tabular-nums">{formatKg(l?.weightKg ?? null)}</p>
        <p className="text-sm font-medium text-positive">
          {s.remainingKg !== null && s.remainingKg > 0 ? `Faltam ${formatKg(s.remainingKg)} · ` : ''}{formatPace(s.monthlyPaceKg)}
        </p>
        {s.history.length > 0 && <WeightChart summary={s} />}
        {details && <p className="text-sm text-content-secondary">{details}</p>}
      </Card>

      <section>
        <SectionHeader title="Consultas" />
        {checkIns.isError && <ErrorState title="Não deu para carregar as consultas" onRetry={() => checkIns.refetch()} retryLabel="Tentar de novo" />}
        {checkIns.data?.length === 0 && <EmptyState title="Nenhuma consulta ainda" description="Lance peso e meta de kcal da nutricionista." />}
        <div className="space-y-2">
          {checkIns.data?.map((c) => (
            <Card key={c.id} padding="sm" className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">{formatDay(c.date)}</p>
                <p className="text-sm text-content-secondary">
                  {[formatKg(c.weightKg), c.bodyFatPct != null && `${formatNum(c.bodyFatPct)}%`, `${formatNum(c.kcalTarget)} kcal`].filter(Boolean).join(' · ')}
                </p>
              </div>
              <Button variant="ghost" size="sm" disabled={remove.isPending}
                onClick={() => { if (confirm('Excluir esta consulta?')) remove.mutate(c.id, { onError: (e) => toast.error(e.message) }); }}>
                Excluir
              </Button>
            </Card>
          ))}
        </div>
        <p className="mt-3 text-xs text-content-tertiary">A meta de kcal da consulta mais recente vale para a dieta até a próxima.</p>
      </section>

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Nova consulta" dismissible={!create.isPending}>
        <CheckInForm busy={create.isPending} onSubmit={(v) => create.mutate(v, {
          onSuccess: () => { setOpen(false); toast.success('Consulta salva'); },
          onError: (e) => toast.error(e.message),
        })} />
      </Modal>
    </div>
  );
}
