const fmtDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });
const fmtLabel = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });

export const todayLocal = (): string => fmtDay.format(new Date());

export const addDays = (day: string, n: number): string => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const formatDayLabel = (day: string, today: string): string => {
  if (day === today) return 'Hoje';
  if (day === addDays(today, -1)) return 'Ontem';
  return fmtLabel.format(new Date(`${day}T00:00:00Z`));
};
