import { describe, it, expect, afterEach } from 'vitest';
import { createClient } from '@supabase/supabase-js';
import { admin } from './testUtils';
import { signUpWithProfile, getMyProfile } from './profiles';

const url = process.env.VITE_SUPABASE_URL ?? 'http://localhost:54321';
const anonKey = process.env.VITE_SUPABASE_ANON_KEY!;

const created: string[] = [];
afterEach(async () => {
  while (created.length) {
    const id = created.pop()!;
    await admin.auth.admin.deleteUser(id).catch(() => {});
  }
});

describe('profiles', () => {
  it('signUpWithProfile creates an auth user and profile row with the chosen role', async () => {
    const client = createClient(url, anonKey, { auth: { persistSession: false } });
    const email = `signup-${crypto.randomUUID()}@example.com`;
    const result = await signUpWithProfile(client, {
      email,
      password: 'workshop-pw-12345',
      displayName: 'Coach K',
      role: 'coach',
    });
    created.push(result.userId);
    const profile = await getMyProfile(client);
    expect(profile).toMatchObject({
      id: result.userId,
      display_name: 'Coach K',
      role: 'coach',
    });
  });
});
