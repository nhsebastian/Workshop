import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Role } from './supabase';

const url = process.env.VITE_SUPABASE_URL ?? 'http://localhost:54321';
const anonKey = process.env.VITE_SUPABASE_ANON_KEY!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!anonKey || !serviceKey) {
  throw new Error('Tests require VITE_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY in env');
}

// Service-role client bypasses RLS — used only for setup/teardown.
export const admin = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export interface TestUser {
  email: string;
  password: string;
  userId: string;
  client: SupabaseClient;
}

export async function makeUser(role: Role, displayName: string): Promise<TestUser> {
  const email = `test-${crypto.randomUUID()}@example.com`;
  const password = 'workshop-pw-12345';

  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (createErr || !created.user) throw createErr ?? new Error('createUser failed');
  const userId = created.user.id;

  // Insert profile via admin (bypasses RLS).
  const { error: profErr } = await admin
    .from('profiles')
    .insert({ id: userId, display_name: displayName, role });
  if (profErr) throw profErr;

  // Make a per-user anon client and sign in.
  const client = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: signInErr } = await client.auth.signInWithPassword({ email, password });
  if (signInErr) throw signInErr;

  return { email, password, userId, client };
}

export async function deleteUser(userId: string): Promise<void> {
  await admin.auth.admin.deleteUser(userId);
}
