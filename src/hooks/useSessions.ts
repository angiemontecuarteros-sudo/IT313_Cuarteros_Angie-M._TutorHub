import { useQuery } from '@tanstack/react-query';

import {
  getSessions,
  getSessionById,
} from '@/services/sessionsApi';

export function useSessions() {
  const query = useQuery({
    queryKey: ['sessions'],
    queryFn: getSessions,
    staleTime: 30_000,
  });

  return {
    sessions: query.data ?? [],
    loading: query.isPending,
    error: query.error,
    refreshing: query.isRefetching,
    refresh: query.refetch,
  };
}

export function useSession(sessionId: number) {
  const query = useQuery({
    queryKey: ['sessions', sessionId],
    queryFn: async () =>
      (await getSessionById(sessionId)) ?? null,
    staleTime: 30_000,
  });

  return {
    session: query.data ?? undefined,
    loading: query.isPending,
    error: query.error,
    refresh: query.refetch,
  };
}