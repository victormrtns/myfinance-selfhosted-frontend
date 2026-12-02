import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';

export type BtcEntryDto = { id: string; date: string; sats: number; note: string | null; brlPaid: string | null };
export type BtcSummaryDto = {
  totalSats: number; btc: string; priceBrl: string | null; valueBrl: string | null; quoteAt: string | null;
  stale: boolean; goalSats: number; progressPct: number; entries: number;
  avgPriceBrl: string | null; paidBrl: string | null; pricedValueBrl: string | null; gainBrl: string | null; gainPct: string | null;
};
export type BtcEntryInput = { date: string; sats: number; note: string | null; brlPaid?: string | null };

const useInvalidate = () => {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: ['btc'] }), qc.invalidateQueries({ queryKey: ['goals'] })]);
};

export const useBtcSummary = () => useQuery({ queryKey: ['btc', 'summary'], queryFn: () => apiFetch<BtcSummaryDto>('/btc/summary') });
export const useBtcEntries = () => useQuery({ queryKey: ['btc', 'entries'], queryFn: () => apiFetch<BtcEntryDto[]>('/btc/entries') });
export const useAddBtcEntry = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (b: BtcEntryInput) => apiFetch<BtcEntryDto & { totalSats: number; milestone: number | null }>('/btc/entries', { method: 'POST', body: b }),
    onSuccess: invalidate,
  });
};
export const useDeleteBtcEntry = () => {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: string) => apiFetch<void>(`/btc/entries/${id}`, { method: 'DELETE' }), onSuccess: invalidate });
};
