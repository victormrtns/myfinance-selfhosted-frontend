import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { todayLocal } from '../lib/dates';
import { goalsQuery, settingsQuery } from '../features/goals/api';
import { summaryQuery, transactionsQuery } from '../features/transactions/api';
import { dietDayQuery, dietStreakQuery } from '../features/diet/api';
import { bodySummaryQuery } from '../features/body/api';
import { ArrowLeftRight, Flame, Home, Scale, KanbanSquare, PiggyBank, Settings } from 'lucide-react';
import { BrandMark } from './BrandMark';

const NAV: { to: string; label: string; short?: string; icon: typeof Home }[] = [
  { to: '/painel', label: 'Metas', icon: Home },
  { to: '/movimentacoes', label: 'Movimentações', short: 'Extrato', icon: ArrowLeftRight },
  { to: '/reservas', label: 'Reservas', icon: PiggyBank },
  { to: '/dieta', label: 'Dieta', icon: Flame },
  { to: '/corpo', label: 'Corpo', icon: Scale },
  { to: '/board', label: 'Board', icon: KanbanSquare },
  { to: '/config', label: 'Ajustes', icon: Settings },
];

const link = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-brand-soft text-brand-on-soft' : 'text-content-secondary hover:bg-surface-sunken'}`;

/** Right after login: warm the main tabs' data and code so switching tabs is instant. */
function usePrefetchMainTabs() {
  const qc = useQueryClient();
  useEffect(() => {
    const today = todayLocal();
    const month = today.slice(0, 7);
    [goalsQuery, settingsQuery, summaryQuery(month), transactionsQuery(month), dietDayQuery(today), dietStreakQuery(), bodySummaryQuery]
      .forEach((q) => void qc.prefetchQuery(q as Parameters<typeof qc.prefetchQuery>[0]));
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1500));
    idle(() => {
      void import('../features/transactions/TransactionsPage');
      void import('../features/diet/DietPage');
      void import('../features/body/BodyPage');
      void import('../features/reserves/ReservesPage');
    });
  }, [qc]);
}

export default function AppLayout() {
  usePrefetchMainTabs();
  const wide = useLocation().pathname === '/board'; // the board needs room for five columns
  return (
    <div className="min-h-screen bg-surface md:flex">
      <nav aria-label="Navegação principal" className="hidden md:flex md:w-56 md:flex-col md:gap-1 md:border-r md:border-line md:p-4">
        <div className="mb-6 flex items-center gap-2 px-2"><BrandMark className="h-8 w-8" /><span className="text-lg font-bold">MaiLaife</span></div>
        {NAV.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={link}><Icon className="h-5 w-5" aria-hidden />{label}</NavLink>)}
      </nav>
      <main id="main-content" className={`mx-auto w-full ${wide ? 'max-w-7xl' : 'max-w-3xl'} min-w-0 flex-1 px-4 pb-28 pt-6 md:pb-10`}><Outlet /></main>
      <nav aria-label="Navegação" className="fixed inset-x-0 bottom-0 grid grid-cols-7 border-t border-line bg-surface-elevated pb-[env(safe-area-inset-bottom)] md:hidden">
        {NAV.map(({ to, label, short, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 text-[11px] ${isActive ? 'text-brand' : 'text-content-tertiary'}`}>
            <Icon className="h-5 w-5" aria-hidden />{short ?? label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
