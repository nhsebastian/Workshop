import { useState } from 'react';
import type { Profile, Task } from '../lib/supabase';
import { deleteTask } from '../lib/tasks';
import { supabase } from '../lib/supabase';
import TaskForm from './TaskForm';

interface Props {
  task: Task;
  assignee?: Profile;
  coach: Profile;
  players: Profile[];
  onChanged: () => void;
}

export default function TaskRow({ task, assignee, coach, players, onChanged }: Props) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <TaskForm
        coach={coach}
        players={players}
        initial={task}
        onSaved={() => { setEditing(false); onChanged(); }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <div className="flex items-start justify-between p-3 bg-white rounded-xl shadow-sm">
      <div>
        <div className="font-medium">{task.title} <span className="text-xs text-slate-500">[{task.priority}] [{task.status}]</span></div>
        {task.description && <div className="text-sm text-slate-600">{task.description}</div>}
        <div className="text-xs text-slate-500">
          → {assignee?.display_name ?? task.assignee_id}{task.due_date ? ` · due ${task.due_date}` : ''}
        </div>
      </div>
      <div className="flex gap-2 text-sm">
        <button onClick={() => setEditing(true)} className="underline">Edit</button>
        <button
          onClick={async () => {
            if (!confirm('Delete this task?')) return;
            await deleteTask(supabase, task.id);
            onChanged();
          }}
          className="text-red-600 underline"
        >Delete</button>
      </div>
    </div>
  );
}
