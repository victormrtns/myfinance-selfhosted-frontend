import { Link } from 'react-router-dom';
import { useBtcSummary } from '../bitcoin/api';
import { formatSats } from '../bitcoin/logic';
import { formatBRL, formatEUR } from '../../lib/money';
import { Button, Card } from '../../components/ui';
import type { GoalDto, GoalKind } from '../../api/types';
import { formatDay } from '../body/format';
import { STATUS_LABEL, formatGoalValue, paceText } from './format';

const LINK: Partial<Record<GoalKind, string>> = {
  SPAIN_RESERVE: '/reservas', WEIGHT: '/corpo', BTC_SATS: '/reservas/bitcoin', TRAINING_JIU: '/treinos', TRAINING_GYM: '/treinos',
};
const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

function Bar({ goal, dark }: { goal: GoalDto; dark?: boolean }) {
  const pct = goal.current === null ? 0 : Math.min(100, Math.max(0, goal.progressPct)); // no data yet: empty, not "done"
  return (
    <div className={`h-2 rounded-full ${dark ? 'bg-white/15' : 'bg-surface-sunken'}`} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={`Progresso de ${goal.title}`}>
      <div className={`h-2 rounded-full ${dark ? 'bg-gold' : 'bg-brand-fill'}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function BtcValue() {
  const s = useBtcSummary().data;
  if (!s?.valueBrl) return null;
  return <p className="text-sm text-white/70">{formatBRL(s.valueBrl)}{s.stale ? ' · cotação desatualizada' : ''}</p>;
}

/** `compact`: the small side-by-side training cards ("12/150"). BTC renders on an always-dark card (`dark` switches its tokens). */
export function GoalCard({ goal, today, onAddEntry, compact }: { goal: GoalDto; today: string; onAddEntry?(): void; compact?: boolean }) {
  const to = LINK[goal.kind];
  const dark = goal.kind === 'BTC_SATS';
  const muted = dark ? 'text-white/60' : 'text-content-secondary';
  const statusLine = today < goal.startDate ? (
    <p className={`text-xs ${muted}`}>começa em {formatDay(goal.startDate)}</p>
  ) : goal.status === 'NO_DATA' ? (
    <p className={`text-sm ${muted}`}>sem dados ainda · {paceText(goal, today)}</p>
  ) : (
    <p className={`text-sm font-medium ${goal.status === 'BEHIND' ? 'text-warning' : 'text-positive'}`}>
      {STATUS_LABEL[goal.status]} · {paceText(goal, today)}
    </p>
  );

  const card = compact ? (
    <Card padding="sm" interactive={!!to} className="h-full space-y-2">
      <p className={`text-sm font-semibold ${muted}`}>{goal.title}</p>
      <p className="font-rounded text-2xl font-bold tabular-nums">
        {nf.format(goal.current ?? 0)}<span className={`text-base font-normal ${muted}`}>/{nf.format(goal.target)}</span>
      </p>
      <Bar goal={goal} />
      {statusLine}
    </Card>
  ) : (
    <Card interactive={!!to} className={`h-full space-y-2 ${dark ? 'dark bg-gray-900 text-white' : ''}`}>
      <p className={`text-sm font-semibold ${muted}`}>{goal.title}</p>
      <p className="font-rounded text-2xl font-bold tabular-nums">
        {goal.current === null ? '—' : dark ? `${formatSats(goal.current)} sats` : formatGoalValue(goal.current, goal.unit, true)}{' '}
        <span className={`text-sm font-normal ${muted}`}>de {formatGoalValue(goal.target, goal.unit)}</span>
      </p>
      {dark && <BtcValue />}
      {goal.reserve && Number(goal.reserve.eur) > 0 && (
        <p className={`text-sm ${muted}`}>
          {formatBRL(goal.reserve.brl)} + {formatEUR(goal.reserve.eur)}{goal.reserve.eurInBrl ? ` (${formatBRL(goal.reserve.eurInBrl)})` : ''}
          {goal.reserve.stale ? ' · cotação desatualizada' : ''}
        </p>
      )}
      <Bar goal={goal} dark={dark} />
      {statusLine}
      <p className={`text-xs ${dark ? 'text-white/50' : 'text-content-tertiary'}`}>
        até {formatDay(goal.activeDeadline)}
        {goal.deadlineMax && goal.activeDeadline === goal.deadline ? ` (limite ${formatDay(goal.deadlineMax)})` : ''}
      </p>
      {onAddEntry && <Button size="sm" variant="secondary" onClick={onAddEntry}>Registrar progresso</Button>}
    </Card>
  );
  return to ? <Link to={to} className="block">{card}</Link> : card;
}
