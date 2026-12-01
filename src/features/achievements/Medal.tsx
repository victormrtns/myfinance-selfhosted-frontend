import type { Achievement } from './api';
import { TIER_COLORS, countLabel, medalState } from './logic';

const SIZES = { md: 'h-16 w-16 text-lg border-4', lg: 'h-28 w-28 text-3xl border-[6px]' };

/** The round medal: tier colours when unlocked, grey when locked, dashed when its data does not exist yet. */
export function Medal({ medal, size = 'md' }: { medal: Achievement; size?: keyof typeof SIZES }) {
  const state = medalState(medal);
  const c = TIER_COLORS[medal.tier];
  const times = state === 'UNLOCKED' ? countLabel(medal) : null;
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center rounded-full font-rounded font-bold leading-none tracking-tight ${SIZES[size]} ${
        state === 'UNLOCKED' ? 'shadow-card' : `border-line bg-surface-sunken text-content-tertiary ${state === 'SOON' ? 'border-dashed opacity-60' : ''}`}`}
      style={state === 'UNLOCKED' ? { backgroundColor: c.fill, borderColor: c.ring, color: c.text } : undefined}
    >
      {medal.glyph}
      {times && (
        <span className={`absolute -bottom-1 -right-1 rounded-full border border-line bg-surface font-bold leading-none text-content shadow-card ${size === 'lg' ? 'px-2 py-1 text-sm' : 'px-1.5 py-0.5 text-[10px]'}`}>{times}</span>
      )}
    </span>
  );
}
