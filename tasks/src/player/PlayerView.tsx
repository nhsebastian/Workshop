import { toggleDone, type Task } from '../lib/tasks';

type Props = {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
};

export function PlayerView({ tasks, setTasks }: Props) {
  if (tasks.length === 0) {
    return (
      <div className="rounded border bg-white px-4 py-3 text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
        No tasks assigned.
      </div>
    );
  }
  return (
    <ul className="divide-y rounded border bg-white dark:divide-gray-700 dark:border-gray-700 dark:bg-gray-800">
      {tasks.map(t => (
        <li key={t.id} className="flex items-center gap-3 px-4 py-3">
          <input
            type="checkbox"
            className="h-4 w-4"
            checked={t.done}
            onChange={() => setTasks(toggleDone(tasks, t.id))}
            aria-label={`Mark "${t.title}" done`}
          />
          <div
            className={
              t.done
                ? 'flex-1 line-through text-gray-400 dark:text-gray-500'
                : 'flex-1'
            }
          >
            <div className="font-medium">{t.title}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {t.skill} · due {t.dueDate}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
