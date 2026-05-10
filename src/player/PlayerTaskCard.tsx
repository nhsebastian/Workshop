import type { Status, Task } from '../lib/supabase';
import { updateTask } from '../lib/tasks';
import { supabase } from '../lib/supabase';

const NEXT: Record<Status, Status | null> = { todo: 'doing', doing: 'done', done: null };
const PREV: Record<Status, Status | null> = { todo: null, doing: 'todo', done: 'doing' };

export default function PlayerTaskCard({ task, onChanged }: { task: Task; onChanged: () => void }) {
  async function move(s: Status) {
    await updateTask(supabase, task.id, { status: s });
    onChanged();
  }

  return (
    <div className="p-3 bg-white rounded-xl shadow-sm">
      <div className="font-medium">{task.title} <span className="text-xs text-slate-500">[{task.priority}]</span></div>
      {task.description && <div className="text-sm text-slate-600">{task.description}</div>}
      {task.due_date && <div className="text-xs text-slate-500">due {task.due_date}</div>}
      <div className="mt-2 flex gap-2 text-sm">
        {PREV[task.status] && <button onClick={() => move(PREV[task.status]!)} className="underline">← {PREV[task.status]}</button>}
        {NEXT[task.status] && <button onClick={() => move(NEXT[task.status]!)} className="bg-slate-900 text-white px-2 py-1 rounded">{NEXT[task.status]} →</button>}
      </div>
    </div>
  );
}
