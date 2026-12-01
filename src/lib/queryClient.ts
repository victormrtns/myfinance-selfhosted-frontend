import { MutationCache, QueryClient } from '@tanstack/react-query';

/**
 * Create and configure QueryClient instance
 */
export const queryClient: QueryClient = new QueryClient({
  // Any write can unlock a medal: the medal lists refetch after every successful mutation.
  mutationCache: new MutationCache({ onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['achievements'] }) }),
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

