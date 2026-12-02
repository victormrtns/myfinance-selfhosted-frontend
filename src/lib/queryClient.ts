import { MutationCache, QueryClient } from '@tanstack/react-query';

/**
 * Create and configure QueryClient instance
 */
export const queryClient: QueryClient = new QueryClient({
  // Any write can unlock a medal or move the portfolio (BTC + euro): both refetch after every successful mutation.
  mutationCache: new MutationCache({
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ['achievements'] }); void queryClient.invalidateQueries({ queryKey: ['portfolio'] }); },
  }),
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
    mutations: {
      retry: 0,
    },
  },
});

