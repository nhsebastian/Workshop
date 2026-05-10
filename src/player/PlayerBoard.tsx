import { useEffect, useState } from 'react';
import type { Profile, Status, Task } from '../lib/supabase';
import { listTasksForPlayer } from '../lib/tasks';
import { supabase } from '../lib/supabase';
import PlayerTaskCard from './PlayerTaskCard';

const COLUMNS: Status[] = ['todo', 'doing', 'done'];

export default function PlayerBoard({ player }: { player: Profile }) {
  const [tasks, setTasks] = useState<Task[]>([]);

  async function refresh() {
    const t = await listTasksForPlayer(supabase);
    setTasks(t);
  }
  useEffect(() => { refresh(); }, []);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-semibold">My tasks — {player.display_name}</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COLUMNS.map(col => (
          <div key={col} className="space-y-2">
            <h2 className="text-lg font-medium capitalize">{col}</h2>
            {tasks.filter(t => t.status === col).map(t => (
              <PlayerTaskCard key={t.id} task={t} onChanged={refresh} />
            ))}
            {tasks.filter(t => t.status === col).length === 0 && (
              <div className="text-sm text-slate-500">—</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
