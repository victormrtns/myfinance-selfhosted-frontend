export type PortfolioSide = { paidBrl: string; valueBrl: string | null; gainBrl: string | null; gainPct: number | null };
/** GET /portfolio/summary: BTC + euro as one position. `gainPct` is a fraction (0.1 = 10%). */
export type PortfolioDto = PortfolioSide & {
  /** BTC bought without a price, at today's quote: counted in both paid and value, so it adds no gain. */
  neutralBrl: string | null;
  stale: boolean;
  btc: PortfolioSide & { sats: number };
  eur: PortfolioSide & { eur: string };
};

/** 0.0857 → "+8,6%", -0.1 → "−10,0%", 0 → "0,0%"; null (nothing paid, or no quote) → "". */
export const pctText = (p: number | null) =>
  (p === null ? '' : `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p * 100).toFixed(1).replace('.', ',')}%`);

export const gainTone = (gain: string | null) => (gain === null || Number(gain) === 0 ? '' : Number(gain) > 0 ? 'text-positive' : 'text-negative');

/** Nothing bought yet: the card stays out of the way. */
export const isEmpty = (p: PortfolioDto) => p.btc.sats === 0 && Number(p.eur.eur) === 0;
