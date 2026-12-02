import { lazy, Suspense, useEffect } from 'react';
import { Flame, Pencil, Trophy } from 'lucide-react';
import { Button, Card, ErrorState, Skeleton, usePrompt } from '../../components/ui';
import { useConfetti } from '../../context/ConfettiContext';
import { formatBRL, parseMoneyInput } from '../../lib/money';
import { monthLabel } from '../goals/format';
import { fireOnce } from '../panel/celebrations';
import { apiMessage } from '../transactions/api';
import { useContributions, useContributionSettings, useSetMinContribution } from './api';
import { comparisons, recordEvent, STATUS_COLOR, statusText } from './logic';

const ContributionsChart = lazy(() => import('./ContributionsChart').then((m) => ({ default: m.ContributionsChart })));
const plain = (v: string) => Number(v).toFixed(2).replace('.', ',');

export default function ContributionsPage() {
  const q = useContributions();
  const settings = useContributionSettings();
  const setMin = useSetMinContribution();
  const prompt = usePrompt();
  const { showConfetti } = useConfetti();
  const s = q.data;
  const event = s ? recordEvent(s) : null;
  useEffect(() => { if (event) fireOnce(event, showConfetti); }, [event, showConfetti]);

  const editMin = async () => {
    const suggested = settings.data?.suggested;
    const v = await prompt({
      title: 'Aporte mínimo mensal',
      message: suggested ? `Sugerido para a meta da Espanha: ${formatBRL(suggested)} por mês. Deixe 0 para usar o sugerido.` : undefined,
      label: 'Valor em R$', confirmLabel: 'Salvar',
      defaultValue: settings.data?.min ? plain(settings.data.min) : suggested ? plain(suggested) : '',
    });
    if (v === null) return;
    const parsed = parseMoneyInput(v);
    if (parsed || /^\s*0([,.]0*)?\s*$/.test(v)) setMin.mutate(parsed);
  };

  if (q.isError && !s) return <ErrorState title="Não deu para carregar os aportes" onRetry={() => q.refetch()} retryLabel="Tentar de novo" />;
  if (!s) return <Skeleton className="h-64" />;
  const c = s.current;
  const error = apiMessage(setMin.error, 'Não deu para salvar o mínimo. Tente de novo.');

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Aportes</h1>
      <Card className="space-y-2">
        <p className="text-sm font-semibold text-content-secondary">Aporte de {monthLabel(c.month).toLowerCase()}</p>
        <p className="font-rounded text-4xl font-bold tabular-nums">{formatBRL(c.total)}</p>
        <p className={`text-lg font-semibold ${STATUS_COLOR[c.status]}`}>{statusText(c)}</p>
        <div className="flex items-center justify-between gap-2 text-sm text-content-secondary">
          <span>Mínimo {formatBRL(s.min)}{s.minIsSuggested && ' (sugerido)'}</span>
          <Button size="sm" variant="ghost" icon={Pencil} onClick={editMin} isLoading={setMin.isPending}>Editar</Button>
        </div>
        {error && <p role="alert" className="text-sm text-negative">{error}</p>}
        {s.stale && <p className="text-xs text-content-tertiary">Algum bitcoin ficou de fora: sem cotação do dia.</p>}
      </Card>

      <Card className="space-y-2">
        <p className="text-sm font-semibold text-content-secondary">Comparando</p>
        {comparisons(c).length ? (
          <ul className="space-y-1 text-sm">{comparisons(c).map((t) => <li key={t}>{t}</li>)}</ul>
        ) : <p className="text-sm text-content-secondary">Ainda sem meses anteriores para comparar.</p>}
        {s.streakAtMin > 0 && (
          <p className="flex items-center gap-2 text-sm font-semibold text-gold-text">
            <Flame className="h-5 w-5" aria-hidden /> {s.streakAtMin === 1 ? '1 mês no mínimo' : `${s.streakAtMin} meses seguidos no mínimo`}
            {s.bestStreakAtMin > s.streakAtMin && <span className="font-normal text-content-secondary">· recorde {s.bestStreakAtMin}</span>}
          </p>
        )}
        {s.recordMonth && (
          <p className="flex items-center gap-2 text-sm text-content-secondary">
            <Trophy className="h-4 w-4 text-gold" aria-hidden /> Recorde: {formatBRL(s.recordMonth.total)} em {monthLabel(s.recordMonth.month).toLowerCase()} {s.recordMonth.month.slice(0, 4)}
          </p>
        )}
      </Card>

      <Card className="space-y-2">
        <p className="text-sm font-semibold text-content-secondary">Últimos 12 meses</p>
        <Suspense fallback={<Skeleton className="h-56" />}><ContributionsChart summary={s} /></Suspense>
      </Card>
    </div>
  );
}
