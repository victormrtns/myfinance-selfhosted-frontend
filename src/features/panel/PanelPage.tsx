import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ChevronRight, Flame, Plus } from 'lucide-react';
import { BrandCard, Button, Card, ErrorState, Skeleton } from '../../components/ui';
import type { GoalDto, GoalKind } from '../../api/types';
import { todayLocal } from '../../lib/dates';
import { useDietDay, useDietStreak } from '../diet/api';
import { StreakCalendar } from '../diet/StreakCalendar';
import { DebtsCard } from '../cards/DebtsCard';
import { BudgetCard } from '../budget/BudgetCard';
import { ContributionsCard } from '../contributions/ContributionsCard';
import { PortfolioCard } from '../portfolio/PortfolioCard';
import { formatNum } from '../body/format';
import { useGoals, useSettings } from '../goals/api';
import { useAchievements } from '../achievements/api';
import { unlockedCount } from '../achievements/logic';
import { EntryModal } from '../goals/EntryModal';
import { GoalCard } from '../goals/GoalCard';
import { GoalFormModal } from '../goals/GoalFormModal';
import { DayRings } from './DayRings';
import { daysUntil, longDate, monthLabel } from '../goals/format';

function DietCard({ today }: { today: string }) {
  const day = useDietDay(today);
  const streak = useDietStreak();
  return (
    <Link to="/dieta" className="block">
      <Card interactive className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-content-secondary">Dieta hoje</p>
          <p className="text-sm">{day.data ? `${formatNum(Math.round(day.data.totals.kcal))} / ${day.data.kcalTarget === null ? '—' : formatNum(day.data.kcalTarget)} kcal` : '…'}</p>
        </div>
        {streak.data ? (
          <>
            <div className="flex items-center gap-3">
              <Flame className="h-8 w-8 text-gold" aria-hidden />
              <p className="font-rounded text-2xl font-bold">{streak.data.current} {streak.data.current === 1 ? 'dia' : 'dias'} <span className="text-sm font-normal text-content-secondary">recorde {streak.data.record}</span></p>
            </div>
            <StreakCalendar days={streak.data.days} compact />
          </>
        ) : <Skeleton className="h-24" />}
      </Card>
    </Link>
  );
}

function MedalsCard() {
  const { data } = useAchievements();
  return (
    <Link to="/medalhas" className="block">
      <Card interactive className="flex items-center gap-3">
        <Award className="h-8 w-8 shrink-0 text-gold" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-content-secondary">Medalhas</p>
          <p className="font-rounded text-xl font-bold">{data ? `${unlockedCount(data)} de ${data.length}` : '…'}</p>
        </div>
        <ChevronRight className="h-5 w-5 text-content-tertiary" aria-hidden />
      </Card>
    </Link>
  );
}

export default function PanelPage() {
  const today = todayLocal();
  const goals = useGoals();
  const spainDate = useSettings().data?.spainDate;
  const [creating, setCreating] = useState(false);
  const [entryFor, setEntryFor] = useState<GoalDto | null>(null);

  const list = goals.data?.goals ?? [];
  const byKind = (k: GoalKind) => list.find((g) => g.kind === k);
  const card = (g: GoalDto | undefined, compact?: boolean) => g && <GoalCard key={g.id} goal={g} today={today} compact={compact} />;
  const training = [byKind('TRAINING_JIU'), byKind('TRAINING_GYM')].filter((g): g is GoalDto => !!g);
  const days = spainDate ? daysUntil(spainDate, today) : null;

  return (
    <div className="space-y-4">
      <DayRings today={today} />

      <BrandCard className="space-y-1">
        <p className="text-sm opacity-90">Faltam para a Espanha</p>
        <p className="font-rounded text-5xl font-bold tracking-tight">{days === null ? '…' : `${days} ${days === 1 ? 'dia' : 'dias'}`}</p>
        <p className="text-sm opacity-90">{spainDate ? longDate(spainDate) : ' '}</p>
      </BrandCard>

      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">
          {goals.data ? `${monthLabel(goals.data.month)}: ${goals.data.onPace} de ${goals.data.total} metas no ritmo` : 'Metas'}
        </p>
        <Button size="sm" icon={Plus} onClick={() => setCreating(true)}>Nova meta</Button>
      </div>

      {goals.isError && !goals.data ? (
        <ErrorState title="Não deu para carregar as metas" onRetry={() => goals.refetch()} retryLabel="Tentar de novo" />
      ) : !goals.data ? (
        <Skeleton className="h-48" />
      ) : card(byKind('SPAIN_RESERVE'))}

      <ContributionsCard />

      <PortfolioCard to="/reservas/bitcoin" />

      <DietCard today={today} />

      <MedalsCard />

      <BudgetCard month={today.slice(0, 7)} />

      <DebtsCard />

      {goals.data && (
        <>
          {training.length > 0 && <div className="grid grid-cols-2 gap-4">{training.map((g) => card(g, true))}</div>}
          {card(byKind('WEIGHT'))}
          {card(byKind('BTC_SATS'))}
          {list.filter((g) => g.kind === 'CUSTOM').map((g) => (
            <GoalCard key={g.id} goal={g} today={today} onAddEntry={() => setEntryFor(g)} />
          ))}
        </>
      )}

      {creating && <GoalFormModal onClose={() => setCreating(false)} />}
      {entryFor && <EntryModal goal={entryFor} onClose={() => setEntryFor(null)} />}
    </div>
  );
}
