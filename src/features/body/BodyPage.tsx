import { lazy, Suspense, useState } from 'react';
import { Plus } from 'lucide-react';
import { Badge, Button, Card, EmptyState, ErrorState, Modal, SectionHeader, Skeleton, useConfirm } from '../../components/ui';
import { useBodySummary, useCheckIns, useCreateCheckIn, useDeleteCheckIn, useDeleteWeighIn, useWeighIns } from './api';
import { QuickWeighIn } from './QuickWeighIn';
import { CheckInForm } from './CheckInForm';
import { formatDay, formatKg, formatNum, formatPace } from './format';
import { useToastContext } from '../../context/ToastContext';

// Recharts is heavy: load it only when a chart is shown.
const WeightChart = lazy(() => import('./WeightChart').then((m) => ({ default: m.WeightChart })));

export default function BodyPage() {
  const summary = useBodySummary();
  const checkIns = useCheckIns();
  const create = useCreateCheckIn();
  const remove = useDeleteCheckIn();
  const weighIns = useWeighIns();
  const removeWeighIn = useDeleteWeighIn();
  const toast = useToastContext();
  const confirm = useConfirm();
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

      <QuickWeighIn summary={s} />

      <Card className="space-y-2">
        <p className="text-sm text-content-secondary">Peso · meta {formatKg(s.goal.targetKg)} até {formatDay(s.goal.deadline)}</p>
        <p className="font-rounded text-4xl leading-none font-bold tabular-nums">{formatKg(s.currentKg)}</p>
        <p className="text-sm font-medium text-positive">
          {s.remainingKg !== null && s.remainingKg > 0 ? `Faltam ${formatKg(s.remainingKg)} · ` : ''}{formatPace(s.monthlyPaceKg)}
        </p>
        {s.history.length > 0 && <Suspense fallback={<Skeleton className="h-80" />}><WeightChart summary={s} /></Suspense>}
        {details && <p className="text-sm text-content-secondary">{details}</p>}
      </Card>

      <section>
        <SectionHeader title="Pesagens recentes" />
        {weighIns.isError && <ErrorState title="Não deu para carregar as pesagens" onRetry={() => weighIns.refetch()} retryLabel="Tentar de novo" />}
        {weighIns.data?.length === 0 && <EmptyState title="Nenhuma pesagem ainda" description="Pese-se pelo menos 3 vezes por semana, de preferência em jejum." />}
        <div className="space-y-2">
          {weighIns.data?.slice(0, 10).map((w) => (
            <Card key={w.id} padding="sm" className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">{formatDay(w.date)}</p>
                <p className="flex items-center gap-2 text-sm text-content-secondary">
                  <span className="tabular-nums">{formatKg(w.weightKg)}</span>
                  {w.fasting ? <Badge tone="positive">Jejum</Badge> : <Badge>Sem jejum</Badge>}
                </p>
              </div>
              <Button variant="ghost" size="sm" disabled={removeWeighIn.isPending} aria-label={`Excluir pesagem de ${formatDay(w.date)}`}
                onClick={async () => { if (await confirm({ title: 'Excluir esta pesagem?', confirmLabel: 'Excluir', tone: 'danger' })) removeWeighIn.mutate(w.date, { onError: (e) => toast.error(e.message) }); }}>
                Excluir
              </Button>
            </Card>
          ))}
        </div>
      </section>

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
                onClick={async () => { if (await confirm({ title: 'Excluir esta consulta?', confirmLabel: 'Excluir', tone: 'danger' })) remove.mutate(c.id, { onError: (e) => toast.error(e.message) }); }}>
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
