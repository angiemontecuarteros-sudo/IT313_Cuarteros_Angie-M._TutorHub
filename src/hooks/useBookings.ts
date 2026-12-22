import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/context/AuthContext';
import { getBookings } from '@/services/bookingsApi';

export function useBookings() {
  const { session } = useAuth();

  const userId = session?.user.id;

  const query = useQuery({
    queryKey: ['bookings', userId],

    queryFn: () => {
      if (!userId) {
        throw new Error('You must be signed in.');
      }

      return getBookings();
    },

    enabled: !!userId,

    staleTime: 30_000,
  });

  return {
    bookings: query.data ?? [],
    loading: query.isPending,
    error: query.error,
    refreshing: query.isRefetching,
    refresh: query.refetch,
  };
}