import type { SupabaseClient } from '@supabase/supabase-js';
import type { Profile, Role } from './supabase';

export interface SignUpInput {
  email: string;
  password: string;
  displayName: string;
  role: Role;
}

export async function signUpWithProfile(
  client: SupabaseClient,
  input: SignUpInput
): Promise<{ userId: string }> {
  const { data, error } = await client.auth.signUp({
    email: input.email,
    password: input.password,
  });
  if (error || !data.user) throw error ?? new Error('signUp returned no user');

  // In local dev, signUp returns a session immediately. In hosted Supabase with
  // email confirmation enabled, the caller must verify before insert succeeds.
  const { error: profErr } = await client.from('profiles').insert({
    id: data.user.id,
    display_name: input.displayName,
    role: input.role,
  });
  if (profErr) throw profErr;
  return { userId: data.user.id };
}

export async function getMyProfile(client: SupabaseClient): Promise<Profile | null> {
  const { data: session } = await client.auth.getUser();
  if (!session.user) return null;
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .maybeSingle();
  if (error) throw error;
  return (data as Profile) ?? null;
}

export async function listPlayers(client: SupabaseClient): Promise<Profile[]> {
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('role', 'player')
    .order('display_name');
  if (error) throw error;
  return (data ?? []) as Profile[];
}
