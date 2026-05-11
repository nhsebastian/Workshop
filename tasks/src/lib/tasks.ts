export type Task = {
  id: string;
  title: string;
  skill: string;
  dueDate: string;
  done: boolean;
  createdAt: string;
};

export type NewTaskInput = Pick<Task, 'title' | 'skill' | 'dueDate'>;

export function createTask(tasks: Task[], input: NewTaskInput): Task[] {
  const next: Task = {
    id: crypto.randomUUID(),
    title: input.title,
    skill: input.skill,
    dueDate: input.dueDate,
    done: false,
    createdAt: new Date().toISOString(),
  };
  return [...tasks, next];
}

export function toggleDone(tasks: Task[], id: string): Task[] {
  return tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t));
}

export function deleteTask(tasks: Task[], id: string): Task[] {
  return tasks.filter(t => t.id !== id);
}

const STORAGE_KEY = 'tasks:v1';

export function loadTasks(): Task[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Task[]) : [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
