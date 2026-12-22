import React from 'react';
import {
  render,
  screen,
  fireEvent,
} from '@testing-library/react-native';

import SessionCard from '@/components/SessionCard';
import type { TutorSession } from '@/types/tutoring';

const session: TutorSession = {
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
};

describe('SessionCard', () => {
  test('displays the session information', async () => {
    await render(
      <SessionCard
        session={session}
        booked={false}
        onPress={jest.fn()}
      />
    );

    expect(
      screen.getByText('Data Structures')
    ).toBeTruthy();

    expect(
      screen.getByText('Programming')
    ).toBeTruthy();

    expect(
      screen.getByText('Learn data structures.')
    ).toBeTruthy();
  });

  test('displays the Booked badge', async () => {
    await render(
      <SessionCard
        session={session}
        booked={true}
        onPress={jest.fn()}
      />
    );

    expect(
      screen.getByText('Booked')
    ).toBeTruthy();
  });

  test('hides the Booked badge when not booked', async () => {
    await render(
      <SessionCard
        session={session}
        booked={false}
        onPress={jest.fn()}
      />
    );

    expect(
      screen.queryByText('Booked')
    ).toBeNull();
  });

  test('displays the Conflict badge', async () => {
    await render(
      <SessionCard
        session={session}
        booked={false}
        conflict={true}
        onPress={jest.fn()}
      />
    );

    expect(
      screen.getByText('Conflict')
    ).toBeTruthy();
  });

  test('calls onPress when the session is tapped', async () => {
    const onPress = jest.fn();

    await render(
      <SessionCard
        session={session}
        booked={false}
        onPress={onPress}
      />
    );

    await fireEvent.press(
      screen.getByText('Data Structures')
    );

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});