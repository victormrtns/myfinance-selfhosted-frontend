const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
export const formatKg = (n: number | null) => (n === null ? '—' : `${nf.format(n)} kg`);
export const formatPace = (pace: number | null) =>
  pace === null ? 'registre a primeira consulta' : pace <= 0 ? 'meta atingida' : `perca ~${nf.format(pace)} kg por mês`;
export const formatNum = (n: number) => nf.format(n);
export const formatDay = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
