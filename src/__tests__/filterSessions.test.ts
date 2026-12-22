import { filterSessions } from '@/utils/filterSessions';
import type { TutorSession } from '@/types/tutoring';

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
  {
    id: 2,
    subject: 'Calculus 1',
    tutor: 'Miguel Santos',
    category: 'Math',
    description: 'Learn calculus.',
    day: 'Mon',
    start_time: '15:30',
    end_time: '17:00',
    room: 'Science Hall, Room 201',
    lat: 8.4549,
    lng: 124.6325,
    seats: 8,
    color: '#7C3AED',
  },
];

describe('filterSessions', () => {
  test('returns all sessions when filters are empty', () => {
    expect(
      filterSessions(sessions, '', 'All')
    ).toEqual(sessions);
  });

  test('searches subjects without case sensitivity', () => {
    expect(
      filterSessions(sessions, 'DATA', 'All')
    ).toEqual([sessions[0]]);
  });

  test('searches tutor names', () => {
    expect(
      filterSessions(sessions, 'miguel', 'All')
    ).toEqual([sessions[1]]);
  });

  test('filters sessions by category', () => {
    expect(
      filterSessions(sessions, '', 'Math')
    ).toEqual([sessions[1]]);
  });

  test('combines search and category filters', () => {
    expect(
      filterSessions(sessions, 'data', 'Math')
    ).toEqual([]);
  });

  test('returns an empty list when nothing matches', () => {
    expect(
      filterSessions(sessions, 'unknown', 'All')
    ).toEqual([]);
  });
});