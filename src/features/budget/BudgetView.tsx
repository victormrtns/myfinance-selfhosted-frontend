import { useEffect, useState, type FormEvent } from 'react';
import { Flame, Pencil } from 'lucide-react';
import { Badge, Button, Card, EmptyState, ErrorState, Field, Input, Modal, Skeleton } from '../../components/ui';
import type { BudgetDto } from '../../api/types';
import { useConfetti } from '../../context/ConfettiContext';
import { useToastContext } from '../../context/ToastContext';
import { formatBRL } from '../../lib/money';
import { toMoneyInput } from '../cards/logic';
import { fireOnce } from '../panel/celebrations';
import { apiMessage, useCategories } from '../transactions/api';
import { monthTitle } from '../transactions/logic';
import { useBudget, usePutBudget } from './api';
import { STATUS, barWidth, budgetStreakText, buildBudgetBody, closedWithinEvent, type BudgetForm } from './logic';

/** Confetti + toast once per device when the last closed month ended within the budget. */
export function useBudgetCelebration(b: BudgetDto | undefined) {
  const { showConfetti } = useConfetti();
  const toast = useToastContext();
  const event = closedWithinEvent(b);
  useEffect(() => {
    if (event) fireOnce(event, () => { showConfetti(); toast.success(`${monthTitle(b!.lastClosed!.month)} fechou dentro do orçamento!`); });
  }, [event]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function Bar({ pct, status, label }: { pct: number | null; status: BudgetDto['status']; label: string }) {
  const w = barWidth(pct);
  return (
    <div className="h-2 rounded-full bg-surface-sunken" role="progressbar" aria-valuenow={w} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={`h-2 rounded-full ${status ? STATUS[status].bar : 'bg-line'}`} style={{ width: `${w}%` }} />
    </div>
  );
}

function EditModal({ b, onClose }: { b: BudgetDto; onClose(): void }) {
  const put = usePutBudget();
  const cats = (useCategories().data ?? []).filter((c) => c.kind === 'EXPENSE' && (!c.archived || b.lines.some((l) => l.categoryId === c.id && l.amount)));
  const [f, setF] = useState<BudgetForm>(() => ({
    limit: b.limit ? toMoneyInput(b.limit) : '',
    lines: Object.fromEntries(b.lines.filter((l) => l.amount).map((l) => [l.categoryId, toMoneyInput(l.amount!)])),
  }));
  const built = buildBudgetBody(f);
  const error = 'error' in built ? built.error : apiMessage(put.error, 'Não deu para salvar. Tente de novo.');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if ('body' in built) put.mutate({ month: b.month, ...built.body }, { onSuccess: onClose });
  };
  return (
    <Modal isOpen onClose={onClose} title={`Orçamento de ${monthTitle(b.month)}`} dismissible={!put.isPending}>
      <form className="space-y-4" onSubmit={submit}>
        <p className="text-sm text-content-secondary">Vale para este mês e é copiado para os próximos até você mudar. Deixe em branco o que não tem limite.</p>
        <Field label="Teto geral do mês (R$)">
          <Input inputMode="decimal" placeholder="Sem teto" value={f.limit} onChange={(e) => setF({ ...f, limit: e.target.value })} />
        </Field>
        <div className="space-y-2">
          {cats.map((c) => (
            <label key={c.id} className="flex items-center gap-3 text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: c.color }} aria-hidden />
              <span className="min-w-0 flex-1 truncate">{c.name}</span>
              <Input className="w-32 text-right" inputMode="decimal" placeholder="Sem limite" aria-label={`Limite de ${c.name}`}
                value={f.lines[c.id] ?? ''} onChange={(e) => setF({ ...f, lines: { ...f.lines, [c.id]: e.target.value } })} />
            </label>
          ))}
        </div>
        {error && <p role="alert" className="text-sm text-negative">{error}</p>}
        <Button type="submit" fullWidth isLoading={put.isPending} disabled={!('body' in built)}>Salvar orçamento</Button>
      </form>
    </Modal>
  );
}

/** "Orçamento" tab of Movimentações: overall cap and one bar per expense category for `month`. */
export function BudgetView({ month }: { month: string }) {
  const q = useBudget(month);
  const [editing, setEditing] = useState(false);
  useBudgetCelebration(q.data);
  if (q.isError && !q.data) return <ErrorState title="Não deu para carregar" onRetry={() => q.refetch()} retryLabel="Tentar de novo" />;
  const b = q.data;
  if (!b) return <Skeleton className="h-48" />;
  const hasBudget = b.limit !== null || b.lines.some((l) => l.amount);
  const budgeted = b.lines.filter((l) => l.amount);
  const free = b.lines.filter((l) => !l.amount && Number(l.spent) > 0);

  return (
    <div className="space-y-4">
      {!hasBudget ? (
        <Card>
          <EmptyState title="Sem orçamento ainda" description="Defina um teto para o mês e limites por categoria. Transferências e reservas não contam como gasto." />
          <Button fullWidth onClick={() => setEditing(true)}>Definir orçamento</Button>
        </Card>
      ) : (
        <Card className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-content-secondary">Gasto do mês</p>
              <p className="font-rounded text-2xl font-bold tabular-nums">
                {formatBRL(b.spent)}{b.limit && <span className="text-sm font-normal text-content-secondary"> de {formatBRL(b.limit)}</span>}
              </p>
            </div>
            {b.status && <Badge tone={b.status === 'OK' ? 'positive' : b.status === 'NEAR' ? 'warning' : 'negative'}>{STATUS[b.status].label}</Badge>}
          </div>
          {b.limit && <Bar pct={b.pct} status={b.status} label="Teto do mês" />}
          {b.inheritedFrom && <p className="text-xs text-content-tertiary">Copiado de {monthTitle(b.inheritedFrom)}</p>}
          {b.budgetStreak > 0 && (
            <p className="flex items-center gap-1.5 text-sm"><Flame className="h-4 w-4 text-gold" aria-hidden />{budgetStreakText(b.budgetStreak)}</p>
          )}
          <Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEditing(true)}>Editar orçamento</Button>
        </Card>
      )}

      {budgeted.length > 0 && (
        <Card className="space-y-4">
          {budgeted.map((l) => (
            <div key={l.categoryId} className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: l.color }} aria-hidden />
                <span className="min-w-0 flex-1 truncate font-medium">{l.name}</span>
                <span className={`shrink-0 tabular-nums ${l.status ? STATUS[l.status].text : ''}`}>{formatBRL(l.spent)}</span>
                <span className="shrink-0 text-xs text-content-tertiary tabular-nums">/ {formatBRL(l.amount!)}</span>
              </div>
              <Bar pct={l.pct} status={l.status} label={`${l.name}: ${l.status ? STATUS[l.status].label : ''}`} />
            </div>
          ))}
        </Card>
      )}

      {(free.length > 0 || Number(b.uncategorized) > 0) && (
        <Card className="space-y-2">
          <p className="text-sm font-semibold text-content-secondary">Sem limite</p>
          {free.map((l) => (
            <div key={l.categoryId} className="flex items-center gap-2 text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: l.color }} aria-hidden />
              <span className="min-w-0 flex-1 truncate">{l.name}</span>
              <span className="tabular-nums">{formatBRL(l.spent)}</span>
            </div>
          ))}
          {Number(b.uncategorized) > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-line" aria-hidden />
              <span className="min-w-0 flex-1 truncate">Sem categoria</span>
              <span className="tabular-nums">{formatBRL(b.uncategorized)}</span>
            </div>
          )}
        </Card>
      )}

      {editing && <EditModal b={b} onClose={() => setEditing(false)} />}
    </div>
  );
}
