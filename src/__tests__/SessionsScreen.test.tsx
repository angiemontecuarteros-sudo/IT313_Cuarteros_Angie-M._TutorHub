import React from 'react';

import {
  render,
  screen,
} from '@testing-library/react-native';

import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

import SessionsScreen from '@/screens/SessionsScreen';
import { getSessions } from '@/services/sessionsApi';
import { useFilterStore } from '@/store/useFilterStore';

import type { TutorSession } from '@/types/tutoring';

jest.mock('@/services/sessionsApi', () => ({
  getSessions: jest.fn(),
  getSessionById: jest.fn(),
}));

jest.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    session: null,
  }),
}));

jest.mock('@/hooks/useBookings', () => ({
  useBookings: () => ({
    bookings: [],
    loading: false,
    error: null,
    refreshing: false,
    refresh: jest.fn(),
  }),
}));

jest.mock(
  '@react-native-async-storage/async-storage',
  () =>
    require(
      '@react-native-async-storage/async-storage/jest/async-storage-mock'
    )
);

const mockGetSessions = jest.mocked(getSessions);

jest.setTimeout(30000);

const sessions: TutorSession[] = [
  {
    id: 1,
    subject: 'Data Structures',
    tutor: 'Ana Cruz',
    category: 'Programming',
    description: 'Learn data structures.',
    day: 'Mon',
    start_time: '15:00',
    end_time: '16:30',
    room: 'ICT Building, Lab 2',
    lat: 8.4542,
    lng: 124.6319,
    seats: 5,
    color: '#2563EB',
  },
];

type ScreenProps = React.ComponentProps<
  typeof SessionsScreen
>;

const props = {
  navigation: {
    navigate: jest.fn(),
  },
  route: {
    key: 'Sessions-test',
    name: 'Sessions',
  },
} as unknown as ScreenProps;

function renderScreen() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <SessionsScreen {...props} />
    </QueryClientProvider>
  );
}

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetSessions.mockReset();
    useFilterStore.getState().clearFilters();
  });

  test('displays sessions returned by the service', async () => {
    mockGetSessions.mockResolvedValue(sessions);

    await renderScreen();

    expect(
      await screen.findByText('Data Structures')
    ).toBeTruthy();

    expect(
      screen.getByText('TutorHub')
    ).toBeTruthy();

    expect(mockGetSessions).toHaveBeenCalled();
  });

  test('displays an error when the service fails', async () => {
    mockGetSessions.mockRejectedValue(
      new Error('Network error')
    );

    await renderScreen();

    expect(
      await screen.findByText('Unable to load sessions')
    ).toBeTruthy();

    expect(
      screen.getByText(
        'Please check your internet connection and try again.'
      )
    ).toBeTruthy();
  });
});