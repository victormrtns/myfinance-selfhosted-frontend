import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';

export type ReportTotals = { month: string; income: string; expenses: string; balance: string };
export type MonthlyReport = ReportTotals & {
  byCategory: { categoryId: string | null; name: string; color: string; amount: string; pct: number }[];
  evolution: ReportTotals[];
};

// Under ['summary'] so every money write (useInvalidateMoney) refreshes it.
export const useMonthlyReport = (month: string) =>
  useQuery({ queryKey: ['summary', 'report', month], queryFn: () => apiFetch<MonthlyReport>(`/reports/monthly?month=${month}`), placeholderData: keepPreviousData });
