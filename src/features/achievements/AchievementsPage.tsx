import { useState } from 'react';
import { Badge, BrandCard, ErrorState, Modal, Skeleton } from '../../components/ui';
import { useAchievements, type Achievement } from './api';
import { TIER_COLORS, TIER_LABEL, byGroup, medalState, progressLabel, progressPct, unlockedCount, unlockedOn } from './logic';

const SIZES = { md: 'h-16 w-16 text-lg border-4', lg: 'h-28 w-28 text-3xl border-[6px]' };

/** The round medal: tier colours when unlocked, grey when locked, dashed when its data does not exist yet. */
export function Medal({ medal, size = 'md' }: { medal: Achievement; size?: keyof typeof SIZES }) {
  const state = medalState(medal);
  const c = TIER_COLORS[medal.tier];
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full font-rounded font-bold leading-none tracking-tight ${SIZES[size]} ${
        state === 'UNLOCKED' ? 'shadow-card' : `border-line bg-surface-sunken text-content-tertiary ${state === 'SOON' ? 'border-dashed opacity-60' : ''}`}`}
      style={state === 'UNLOCKED' ? { backgroundColor: c.fill, borderColor: c.ring, color: c.text } : undefined}
    >
      {medal.glyph}
    </span>
  );
}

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
        <p className="text-[15px] text-content">{medal.rule}</p>
        {state === 'UNLOCKED' && <Badge tone="positive">Conquistada em {unlockedOn(medal.unlockedAt!)}</Badge>}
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
  const status = state === 'UNLOCKED' ? 'conquistada' : state === 'SOON' ? 'em breve' : 'bloqueada';
  return (
    <button
      type="button" onClick={onOpen} aria-label={`${medal.name}, ${TIER_LABEL[medal.tier]}, ${status}`}
      className="flex min-w-0 flex-col items-center gap-2 rounded-xl p-2 text-center transition-colors hover:bg-surface-sunken focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
    >
      <Medal medal={medal} />
      <span className={`line-clamp-2 min-h-[2rem] text-xs font-medium leading-4 ${state === 'UNLOCKED' ? 'text-content' : 'text-content-secondary'}`}>{medal.name}</span>
      <span className="flex h-3 w-full items-center justify-center">
        {state === 'LOCKED' && medal.progress && <Bar medal={medal} />}
        {state === 'SOON' && <span className="text-[10px] font-semibold uppercase tracking-wide text-content-tertiary">em breve</span>}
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
