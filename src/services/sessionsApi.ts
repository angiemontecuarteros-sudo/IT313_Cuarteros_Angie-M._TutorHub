import { supabase } from '@/services/supabase';
import type { TutorSession } from '@/types/tutoring';

export async function getSessions(): Promise<TutorSession[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data as TutorSession[];
}

export async function getSessionById(
  sessionId: number
): Promise<TutorSession | undefined> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', sessionId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? (data as TutorSession) : undefined;
}