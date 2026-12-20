import type { Category, TutorSession } from '@/types/tutoring';

export function filterSessions(
  sessions: TutorSession[],
  query: string,
  category: Category | 'All'
): TutorSession[] {
  const search = query.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesSearch =
      session.subject.toLowerCase().includes(search) ||
      session.tutor.toLowerCase().includes(search);

    const matchesCategory =
      category === 'All' ||
      session.category === category;

    return matchesSearch && matchesCategory;
  });
}