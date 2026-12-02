import { useState } from 'react';
import { Badge, BrandCard, ErrorState, Modal, Skeleton } from '../../components/ui';
import { useAchievements, type Achievement } from './api';
import { Medal } from './Medal';
import { TIER_LABEL, byGroup, countLabel, isHidden, medalState, progressLabel, progressPct, unlockedCount, unlockedOn } from './logic';

export { Medal } from './Medal';

const Bar = ({ medal, className = 'h-1.5' }: { medal: Achievement; className?: string }) => (
  <div className={`w-full rounded-full bg-surface-sunken ${className}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progressPct(medal.progress))} aria-label={`Progresso de ${medal.name}`}>
    <div className="h-full rounded-full bg-gold" style={{ width: `${progressPct(medal.progress)}%` }} />
  </div>
);

function Detail({ medal, onClose }: { medal: Achievement; onClose(): void }) {
  const state = medalState(medal);
  return (
    <Modal isOpen onClose={onClose} title={medal.name} description={`${medal.group} · ${TIER_LABEL[medal.tier]}`} size="sm">
      <div className="flex flex-col items-center gap-4 pt-2 text-center">
        <Medal medal={medal} size="lg" />
        <p className="text-control text-content">{medal.rule}</p>
        {state === 'UNLOCKED' && (
          <Badge tone="positive">{medal.count > 1 ? `Conquistada ${medal.count} vezes · a primeira em` : 'Conquistada em'} {unlockedOn(medal.unlockedAt!)}</Badge>
        )}
        {medal.repeatable && <p className="text-sm text-content-secondary">Medalha mensal: dá para ganhar de novo todo mês.</p>}
        {state === 'UNLOCKED' && medal.repeatable && medal.progress && (
          <div className="w-full space-y-1.5">
            <Bar medal={medal} className="h-2" />
            <p className="text-sm text-content-secondary">Este mês: {progressLabel(medal.progress)}</p>
          </div>
        )}
        {state === 'SOON' && <Badge>Em breve</Badge>}
        {state === 'LOCKED' && (
          medal.progress ? (
            <div className="w-full space-y-1.5">
              <Bar medal={medal} className="h-2" />
              <p className="text-sm text-content-secondary">{progressLabel(medal.progress)}</p>
            </div>
          ) : <Badge>Ainda bloqueada</Badge>
        )}
      </div>
    </Modal>
  );
}

function Tile({ medal, onOpen }: { medal: Achievement; onOpen(): void }) {
  const state = medalState(medal);
  const times = countLabel(medal);
  const status = state === 'UNLOCKED' ? `conquistada${times ? ` ${medal.count} vezes` : ''}` : state === 'SOON' ? 'em breve' : 'bloqueada';
  return (
    <button
      type="button" onClick={onOpen} aria-label={`${isHidden(medal) ? 'Medalha surpresa' : medal.name}, ${TIER_LABEL[medal.tier]}, ${status}`}
      className="flex min-w-0 flex-col items-center gap-2 rounded-xl p-2 text-center transition-colors hover:bg-surface-sunken focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
    >
      <Medal medal={medal} />
      <span className={`line-clamp-2 min-h-[2rem] text-xs font-medium leading-4 ${state === 'UNLOCKED' ? 'text-content' : 'text-content-secondary'}`}>{medal.name}</span>
      <span className="flex h-3 w-full items-center justify-center">
        {state === 'LOCKED' && medal.progress && <Bar medal={medal} />}
        {state === 'SOON' && <span className="text-micro font-semibold uppercase tracking-wide text-content-tertiary">em breve</span>}
      </span>
    </button>
  );
}

export default function AchievementsPage() {
  const { data, isError, refetch } = useAchievements();
  const [open, setOpen] = useState<Achievement | null>(null);

  if (isError && !data) return <ErrorState title="Não deu para carregar as medalhas" onRetry={() => refetch()} retryLabel="Tentar de novo" />;
  if (!data) return <div className="space-y-4"><Skeleton className="h-28" /><Skeleton className="h-64" /><Skeleton className="h-64" /></div>;

  const got = unlockedCount(data);
  return (
    <div className="space-y-6">
      <BrandCard className="space-y-3">
        <p className="text-sm opacity-90">Estante de medalhas</p>
        <p className="font-rounded text-5xl font-bold tracking-tight">{got} <span className="text-2xl font-semibold opacity-90">de {data.length}</span></p>
        <div className="h-2 rounded-full bg-white/25" role="progressbar" aria-valuemin={0} aria-valuemax={data.length} aria-valuenow={got} aria-label="Medalhas conquistadas">
          <div className="h-full rounded-full bg-gold" style={{ width: `${data.length ? (got / data.length) * 100 : 0}%` }} />
        </div>
      </BrandCard>

      {byGroup(data).map(({ group, medals }) => (
        <section key={group} aria-labelledby={`g-${medals[0].code}`} className="surface-card p-3 sm:p-4">
          <div className="mb-2 flex items-baseline justify-between px-2">
            <h2 id={`g-${medals[0].code}`} className="font-rounded text-lg font-semibold text-content">{group}</h2>
            <p className="text-sm text-content-secondary">{unlockedCount(medals)} de {medals.length}</p>
          </div>
          <div className="grid grid-cols-3 gap-1 sm:grid-cols-6">
            {medals.map((m) => <Tile key={m.code} medal={m} onOpen={() => setOpen(m)} />)}
          </div>
        </section>
      ))}

      {open && <Detail medal={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
