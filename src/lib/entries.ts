import type { SupabaseClient } from '@supabase/supabase-js';

export type Entry = {
  id: string;
  user_id: string;
  name: string;
  calories: number;
  created_at: string;
};

export async function listToday(
  client: SupabaseClient,
  userId: string,
  localDayStart: Date,
): Promise<Entry[]> {
  const { data, error } = await client
    .from('entries')
    .select()
    .eq('user_id', userId)
    .gte('created_at', localDayStart.toISOString())
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Entry[];
}

export async function addEntry(
  client: SupabaseClient,
  userId: string,
  name: string,
  calories: number,
): Promise<Entry> {
  const { data, error } = await client
    .from('entries')
    .insert({ user_id: userId, name, calories })
    .select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('Insert returned no row');
  return data[0] as Entry;
}

export async function removeEntry(
  client: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await client.from('entries').delete().eq('id', id);
  if (error) throw error;
}
