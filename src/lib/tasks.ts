import type { SupabaseClient } from '@supabase/supabase-js';
import type { Priority, Status, Task } from './supabase';

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  due_date?: string | null;
  priority: Priority;
  assignee_id: string;
  created_by: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  due_date?: string | null;
  priority?: Priority;
  status?: Status;
  assignee_id?: string;
}

export async function createTask(
  client: SupabaseClient,
  input: CreateTaskInput
): Promise<Task> {
  const { data, error } = await client
    .from('tasks')
    .insert(input)
    .select('*')
    .single();
  if (error) throw error;
  return data as Task;
}

export async function listTasksForCoach(client: SupabaseClient): Promise<Task[]> {
  const { data, error } = await client
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Task[];
}

export async function listTasksForPlayer(client: SupabaseClient): Promise<Task[]> {
  // RLS already restricts to assignee_id = auth.uid(); we still order client-side.
  const { data, error } = await client
    .from('tasks')
    .select('*')
    .order('due_date', { ascending: true, nullsFirst: false });
  if (error) throw error;
  return (data ?? []) as Task[];
}

export async function updateTask(
  client: SupabaseClient,
  id: string,
  patch: UpdateTaskInput
): Promise<Task> {
  const { data, error } = await client
    .from('tasks')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as Task;
}

export async function deleteTask(client: SupabaseClient, id: string): Promise<void> {
  const { error } = await client.from('tasks').delete().eq('id', id);
  if (error) throw error;
}
