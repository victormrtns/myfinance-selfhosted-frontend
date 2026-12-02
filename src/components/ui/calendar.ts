export interface CalendarCell { date: string; inMonth: boolean }

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Monday-first grid of whole weeks covering `month` (1-12) of `year`, as 'YYYY-MM-DD' cells. */
export function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7; // Mon=0 … Sun=6
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const total = Math.ceil((lead + daysInMonth) / 7) * 7;
  return Array.from({ length: total }, (_, i) => {
    const d = new Date(Date.UTC(year, month - 1, 1 - lead + i));
    return { date: iso(d), inMonth: d.getUTCMonth() === month - 1 };
  });
}

/** '2026-12-05' → '05/12/2026'. */
export const formatBR = (day: string) => day.split('-').reverse().join('/');
