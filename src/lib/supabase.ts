import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
}

export const supabase = createClient(url, anonKey, {
  auth: { persistSession: true, autoRefreshToken: true },
});

export type Role = 'coach' | 'player';
export type Priority = 'low' | 'med' | 'high';
export type Status = 'todo' | 'doing' | 'done';

export interface Profile {
  id: string;
  display_name: string;
  role: Role;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  priority: Priority;
  status: Status;
  assignee_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}
