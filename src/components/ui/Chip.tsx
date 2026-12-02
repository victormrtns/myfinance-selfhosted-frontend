import { ButtonHTMLAttributes, ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from './cn';

export type Tone = 'neutral' | 'brand' | 'positive' | 'negative' | 'warning' | 'info';

const badgeTones: Record<Tone, string> = {
  neutral: 'bg-surface-sunken text-content-secondary',
  brand: 'bg-brand-soft text-brand-on-soft',
  positive: 'bg-positive-soft text-positive',
  negative: 'bg-negative-soft text-negative-on-soft',
  warning: 'bg-warning/10 text-warning',
  info: 'bg-info/10 text-info-on-soft',
};

/** Small status label ("Pendente", "Atrasado"). */
export const Badge = ({ tone = 'neutral', icon: Icon, children, className }: { tone?: Tone; icon?: LucideIcon; children: ReactNode; className?: string }) => (
  <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap', badgeTones[tone], className)}>
    {Icon && <Icon className="h-3 w-3" aria-hidden="true" />}
    {children}
  </span>
);

/** Black or white text class for a `#RRGGBB` fill, whichever contrasts more (always at least 4.5:1). */
export const onFill = (hex: string): string => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  // 0.179 is the luminance where black and white text contrast the same.
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? 'text-gray-950' : 'text-white';
};

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  icon?: LucideIcon;
  /** Category color (`#RRGGBB`). Defaults to the brand. */
  color?: string;
}

/**
 * Selectable pill: tinted when idle, filled when selected. With a category `color` the text never
 * takes that color: idle is `content` text with a color dot, selected picks black or white by luminance.
 */
export const Chip = ({ selected, icon: Icon, color, className, children, style, type = 'button', ...rest }: ChipProps) => (
  <button
    type={type}
    aria-pressed={selected}
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full px-3 h-8 text-sm font-semibold whitespace-nowrap transition-colors duration-150',
      !color && (selected ? 'bg-brand-fill text-white' : 'bg-brand-soft text-brand-on-soft hover:bg-brand/15'),
      color && (selected ? onFill(color) : 'text-content'),
      className,
    )}
    style={color ? { backgroundColor: selected ? color : `${color}1F`, ...style } : style}
    {...rest}
  >
    {color && !selected && <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />}
    {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
    {children}
  </button>
);
