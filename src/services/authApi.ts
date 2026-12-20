import { supabase } from '@/services/supabase';

export async function signIn(
  email: string,
  password: string
) {
  const { data, error } =
    await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function signUp(
  email: string,
  password: string
) {
  const { data, error } =
    await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}