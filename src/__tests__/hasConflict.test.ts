import { hasConflict } from '@/utils/hasConflict';
import type { TutorSession } from '@/types/tutoring';

const dataStructures: TutorSession = {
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

const calculus: TutorSession = {
  ...dataStructures,
  id: 2,
  subject: 'Calculus 1',
  tutor: 'Miguel Santos',
  category: 'Math',
  start_time: '15:30',
  end_time: '17:00',
};

describe('hasConflict', () => {
  test('detects overlapping sessions on the same day', () => {
    expect(
      hasConflict(calculus, [dataStructures])
    ).toEqual(dataStructures);
  });

  test('does not conflict when session times only touch', () => {
    const candidate: TutorSession = {
      ...calculus,
      start_time: '16:30',
      end_time: '18:00',
    };

    expect(
      hasConflict(candidate, [dataStructures])
    ).toBeNull();
  });

  test('does not conflict on different days', () => {
    const candidate: TutorSession = {
      ...calculus,
      day: 'Tue',
    };

    expect(
      hasConflict(candidate, [dataStructures])
    ).toBeNull();
  });

  test('returns null when there are no bookings', () => {
    expect(
      hasConflict(calculus, [])
    ).toBeNull();
  });

  test('does not conflict with the same session', () => {
    expect(
      hasConflict(dataStructures, [dataStructures])
    ).toBeNull();
  });

  test('returns the first conflicting session', () => {
    const anotherSession: TutorSession = {
      ...dataStructures,
      id: 3,
      subject: 'Web Development',
    };

    expect(
      hasConflict(calculus, [
        dataStructures,
        anotherSession,
      ])
    ).toEqual(dataStructures);
  });
});