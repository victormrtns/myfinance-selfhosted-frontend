export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 112 112" className={className} role="img" aria-label="MaiLaife">
      <g stroke="rgb(var(--gold))" strokeWidth="6" strokeLinecap="round">
        <line x1="56" y1="14" x2="56" y2="26" /><line x1="26" y1="27" x2="33" y2="35" /><line x1="86" y1="27" x2="79" y2="35" />
        <line x1="12" y1="56" x2="23" y2="56" /><line x1="100" y1="56" x2="89" y2="56" />
      </g>
      <path d="M28 74 A28 28 0 0 1 84 74 Z" fill="rgb(var(--gold))" />
      <rect x="12" y="78" width="88" height="10" rx="5" fill="rgb(var(--brand))" />
      <rect x="30" y="94" width="52" height="6" rx="3" fill="rgb(var(--brand))" opacity="0.45" />
    </svg>
  );
}
