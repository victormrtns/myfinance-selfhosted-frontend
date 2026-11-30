const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const brlWhole = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

/** The API sends money as "1234.50"; numbers are accepted for derived values (goal pace). */
export const formatBRL = (v: string | number, opts: { cents?: boolean } = {}) =>
  (opts.cents === false ? brlWhole : brl).format(Number(v));

/** What the user types ("1.234,56", "1234,5", "R$ 70.000") → the API string "1234.56"; null if not a positive amount. */
export function parseMoneyInput(s: string): string | null {
  const t = s.trim().replace(/^R\$\s*/, '');
  const normalized = t.includes(',')
    ? t.replace(/\./g, '').replace(',', '.')
    : /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t;
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(normalized)) return null;
  const n = Number(normalized);
  return n > 0 ? n.toFixed(2) : null;
}
