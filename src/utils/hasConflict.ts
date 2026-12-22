import type { TutorSession } from '@/types/tutoring';

export function hasConflict(
  candidate: TutorSession,
  bookedSessions: TutorSession[]
): TutorSession | null {
  return (
    bookedSessions.find(
      (booked) =>
        candidate.id !== booked.id &&
        candidate.day === booked.day &&
        candidate.start_time < booked.end_time &&
        candidate.end_time > booked.start_time
    ) ?? null
  );
}