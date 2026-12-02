import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import type { GoalKind, GoalStatus } from '../../api/types';

export type ReportTotals = { month: string; income: string; expenses: string; balance: string };
export type MonthlyReport = ReportTotals & {
  byCategory: { categoryId: string | null; name: string; color: string; amount: string; pct: number }[];
  evolution: ReportTotals[];
};

// Under ['summary'] so every money write (useInvalidateMoney) refreshes it.
export const useMonthlyReport = (month: string) =>
  useQuery({ queryKey: ['summary', 'report', month], queryFn: () => apiFetch<MonthlyReport>(`/reports/monthly?month=${month}`), placeholderData: keepPreviousData });

type Portfolio = {
  valueBrl: string | null; stale: boolean; btcPriceBrl: string | null; eurRate: string | null;
  btc: { sats: number; valueBrl: string | null }; eur: { eur: string; valueBrl: string | null };
};
export type MonthClose = {
  month: string; prevMonth: string; asOf: string;
  goals: { onPace: number; total: number };
  saved: { total: string; min: string; minIsSuggested: boolean; status: 'BELOW' | 'AT' | 'ABOVE'; incomePct: number | null; stale: boolean; prev: string };
  finance: Omit<ReportTotals, 'month'> & { prev: Omit<ReportTotals, 'month'> };
  training: { jiu: number; gym: number; minutes: number; prev: { jiu: number; gym: number; minutes: number } };
  diet: { pct: number | null; prev: number | null };
  body: { changeKg: number | null; prev: number | null; weightKg: number | null; weightDate: string | null };
  portfolio: Portfolio & { prev: Portfolio };
  medals: { items: { code: string; glyph: string; name: string; tier: string }[]; prevCount: number };
};

export type Point = { date: string; value: number };
export type GoalReport = {
  id: string; title: string; unit: string; kind: GoalKind; target: number; startValue: number; startDate: string; deadline: string;
  monthlyPace: number; status: GoalStatus; current: number | null; expected: number; diff: number | null;
  projection: { kind: 'REACHED' | 'NO_PROGRESS' | 'ARRIVES' | 'SHORT'; arrival: string | null; valueAtDeadline: number; pctAtDeadline: number } | null;
  real: Point[]; ideal: Point[];
};

// Under ['summary'] like the monthly report, so money writes refresh it; the rest refreshes on focus.
export const useMonthClose = (month: string | null) =>
  useQuery({
    queryKey: ['summary', 'month-close', month],
    queryFn: () => apiFetch<MonthClose>(`/reports/month-close${month ? `?month=${month}` : ''}`),
    placeholderData: keepPreviousData,
  });
export const useGoalsReport = () =>
  useQuery({ queryKey: ['goals', 'report'], queryFn: () => apiFetch<{ today: string; goals: GoalReport[] }>('/reports/goals') });
