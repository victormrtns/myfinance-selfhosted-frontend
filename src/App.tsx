import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { AuthProvider, useAuth } from './auth/AuthProvider';
import { ToastProvider } from './context/ToastContext';
import { ConfettiProvider } from './context/ConfettiContext';
import { DialogProvider } from './components/ui/Dialogs';
import AppLayout from './layout/AppLayout';
import { useHidden } from './lib/privacy';
import LoginPage from './pages/LoginPage';

const PanelPage = lazy(() => import('./features/panel/PanelPage'));
const TransactionsPage = lazy(() => import('./features/transactions/TransactionsPage'));
const ReservesPage = lazy(() => import('./features/reserves/ReservesPage'));
const DietPage = lazy(() => import('./features/diet/DietPage'));
const BodyPage = lazy(() => import('./features/body/BodyPage'));
const TrainingPage = lazy(() => import('./features/training/TrainingPage'));
const AchievementsPage = lazy(() => import('./features/achievements/AchievementsPage'));
const BoardPage = lazy(() => import('./features/board/BoardPage'));
const SettingsPage = lazy(() => import('./features/settings/SettingsPage'));
const InvoicePage = lazy(() => import('./features/cards/InvoicePage'));
const ReportsPage = lazy(() => import('./features/reports/ReportsPage'));

function Private({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  useHidden(); // privacy mode: the formatters are read at render, so toggling re-renders the whole tree from here
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <ConfettiProvider>
          <DialogProvider>
            <BrowserRouter>
              <Suspense fallback={null}>
                <Routes>
                  <Route path="/login" element={<LoginPage />} />
                  <Route element={<Private><AppLayout /></Private>}>
                    <Route path="/painel" element={<PanelPage />} />
                    <Route path="/movimentacoes" element={<TransactionsPage />} />
                    <Route path="/movimentacoes/orcamento" element={<TransactionsPage />} />
                    <Route path="/cartoes/:id" element={<InvoicePage />} />
                    <Route path="/reservas" element={<ReservesPage />} />
                    <Route path="/reservas/bitcoin" element={<ReservesPage />} />
                    <Route path="/reservas/euro" element={<ReservesPage />} />
                    <Route path="/reservas/aportes" element={<ReservesPage />} />
                    <Route path="/bitcoin" element={<Navigate to="/reservas/bitcoin" replace />} />
                    <Route path="/dieta" element={<DietPage />} />
                    <Route path="/corpo" element={<BodyPage />} />
                    <Route path="/treinos" element={<TrainingPage />} />
                    <Route path="/medalhas" element={<AchievementsPage />} />
                    <Route path="/board" element={<BoardPage />} />
                    <Route path="/relatorios" element={<ReportsPage />} />
                    <Route path="/config" element={<SettingsPage />} />
                  </Route>
                  <Route path="*" element={<Navigate to="/painel" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </DialogProvider>
          </ConfettiProvider>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
