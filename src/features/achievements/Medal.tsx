import type { Achievement } from './api';
import { TIER_COLORS, medalState } from './logic';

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
