import { useState } from 'react';
import { createTask, deleteTask, type Task } from '../lib/tasks';

type Props = {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
};

export function CoachView({ tasks, setTasks }: Props) {
  const [title, setTitle] = useState('');
  const [skill, setSkill] = useState('');
  const [dueDate, setDueDate] = useState('');

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !skill.trim() || !dueDate) return;
    setTasks(createTask(tasks, { title: title.trim(), skill: skill.trim(), dueDate }));
    setTitle('');
    setSkill('');
    setDueDate('');
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={onSubmit}
        className="grid grid-cols-1 gap-3 rounded border bg-white p-4 sm:grid-cols-4"
      >
        <input
          className="rounded border px-3 py-2 sm:col-span-2"
          placeholder="Task title (e.g. 1 hour aim training)"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <input
          className="rounded border px-3 py-2"
          placeholder="Skill (e.g. aim)"
          value={skill}
          onChange={e => setSkill(e.target.value)}
        />
        <input
          type="date"
          className="rounded border px-3 py-2"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
        />
        <button
          type="submit"
          className="rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white sm:col-span-4 hover:bg-blue-700"
        >
          Assign task
        </button>
      </form>

      <ul className="divide-y rounded border bg-white">
        {tasks.length === 0 && (
          <li className="px-4 py-3 text-sm text-gray-500">No tasks yet.</li>
        )}
        {tasks.map(t => (
          <li key={t.id} className="flex items-center justify-between px-4 py-3">
            <div>
              <div className="font-medium">{t.title}</div>
              <div className="text-xs text-gray-500">
                {t.skill} · due {t.dueDate} {t.done ? '· done' : ''}
              </div>
            </div>
            <button
              type="button"
              className="text-sm text-red-600 hover:underline"
              onClick={() => setTasks(deleteTask(tasks, t.id))}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
