import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '@/context/AuthContext';

import {
  bookSession,
  cancelBooking,
  checkInBooking,
} from '@/services/bookingsApi';

export function useBookSession() {
  const queryClient = useQueryClient();
  const { session } = useAuth();

  const userId = session?.user.id;

  return useMutation({
    mutationFn: bookSession,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings', userId],
      });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  const { session } = useAuth();

  const userId = session?.user.id;

  return useMutation({
    mutationFn: cancelBooking,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings', userId],
      });
    },
  });
}

export function useCheckInBooking() {
  const queryClient = useQueryClient();
  const { session } = useAuth();

  const userId = session?.user.id;

  return useMutation({
    mutationFn: checkInBooking,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings', userId],
      });
    },
  });
}