import { useState } from 'react';
import type { Profile, Priority, Task } from '../lib/supabase';
import { createTask, updateTask } from '../lib/tasks';
import { supabase } from '../lib/supabase';

interface Props {
  coach: Profile;
  players: Profile[];
  initial?: Task | null;
  onSaved: () => void;
  onCancel?: () => void;
}

export default function TaskForm({ coach, players, initial, onSaved, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [dueDate, setDueDate] = useState(initial?.due_date ?? '');
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? 'med');
  const [assigneeId, setAssigneeId] = useState(initial?.assignee_id ?? players[0]?.id ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      if (initial) {
        await updateTask(supabase, initial.id, {
          title, description: description || null, due_date: dueDate || null, priority, assignee_id: assigneeId,
        });
      } else {
        await createTask(supabase, {
          title, description: description || null, due_date: dueDate || null,
          priority, assignee_id: assigneeId, created_by: coach.id,
        });
      }
      onSaved();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2 p-4 bg-white rounded-xl shadow">
      <input className="w-full border p-2 rounded" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
      <textarea className="w-full border p-2 rounded" placeholder="Description (optional)" value={description ?? ''} onChange={e => setDescription(e.target.value)} />
      <div className="grid grid-cols-3 gap-2">
        <input className="border p-2 rounded" type="date" value={dueDate ?? ''} onChange={e => setDueDate(e.target.value)} />
        <select className="border p-2 rounded" value={priority} onChange={e => setPriority(e.target.value as Priority)}>
          <option value="low">Low</option>
          <option value="med">Med</option>
          <option value="high">High</option>
        </select>
        <select className="border p-2 rounded" value={assigneeId} onChange={e => setAssigneeId(e.target.value)} required>
          {players.map(p => <option key={p.id} value={p.id}>{p.display_name}</option>)}
        </select>
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex gap-2">
        <button disabled={busy} className="bg-slate-900 text-white px-3 py-2 rounded disabled:opacity-50">{initial ? 'Save' : 'Add task'}</button>
        {onCancel && <button type="button" onClick={onCancel} className="px-3 py-2 rounded border">Cancel</button>}
      </div>
    </form>
  );
}
