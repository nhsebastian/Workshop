import { useEffect, useState } from 'react';
import type { Profile, Status, Task } from '../lib/supabase';
import { listTasksForCoach } from '../lib/tasks';
import { listPlayers } from '../lib/profiles';
import { supabase } from '../lib/supabase';
import TaskForm from './TaskForm';
import TaskRow from './TaskRow';

export default function CoachBoard({ coach }: { coach: Profile }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [players, setPlayers] = useState<Profile[]>([]);
  const [filterPlayer, setFilterPlayer] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<Status | ''>('');
  const [showForm, setShowForm] = useState(false);

  async function refresh() {
    const [t, p] = await Promise.all([
      listTasksForCoach(supabase),
      listPlayers(supabase),
    ]);
    setTasks(t); setPlayers(p);
  }
  useEffect(() => { refresh(); }, []);

  const visible = tasks.filter(t =>
    (!filterPlayer || t.assignee_id === filterPlayer) &&
    (!filterStatus || t.status === filterStatus)
  );

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Coach board</h1>
        <button onClick={() => setShowForm(s => !s)} className="bg-slate-900 text-white px-3 py-2 rounded">
          {showForm ? 'Close' : 'New task'}
        </button>
      </div>

      {showForm && players.length > 0 && (
        <TaskForm coach={coach} players={players} onSaved={() => { setShowForm(false); refresh(); }} />
      )}
      {showForm && players.length === 0 && (
        <div className="p-3 bg-amber-50 border rounded">No players yet — ask one to sign up first.</div>
      )}

      <div className="flex gap-2">
        <select className="border p-2 rounded" value={filterPlayer} onChange={e => setFilterPlayer(e.target.value)}>
          <option value="">All players</option>
          {players.map(p => <option key={p.id} value={p.id}>{p.display_name}</option>)}
        </select>
        <select className="border p-2 rounded" value={filterStatus} onChange={e => setFilterStatus(e.target.value as Status | '')}>
          <option value="">All statuses</option>
          <option value="todo">Todo</option>
          <option value="doing">Doing</option>
          <option value="done">Done</option>
        </select>
      </div>

      <div className="space-y-2">
        {visible.map(t => (
          <TaskRow key={t.id} task={t} coach={coach} players={players}
            assignee={players.find(p => p.id === t.assignee_id)}
            onChanged={refresh} />
        ))}
        {visible.length === 0 && <div className="text-slate-500">No tasks match.</div>}
      </div>
    </div>
  );
}
