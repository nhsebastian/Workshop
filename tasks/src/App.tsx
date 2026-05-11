import { useEffect, useState } from 'react';
import { RoleToggle, type Role } from './components/RoleToggle';
import { ThemeToggle } from './components/ThemeToggle';
import { CoachView } from './coach/CoachView';
import { PlayerView } from './player/PlayerView';
import { loadTasks, saveTasks, type Task } from './lib/tasks';
import { loadTheme, saveTheme, applyTheme, type Theme } from './lib/theme';

const ROLE_KEY = 'role:v1';

function loadRole(): Role {
  const raw = localStorage.getItem(ROLE_KEY);
  return raw === 'player' ? 'player' : 'coach';
}

export default function App() {
  const [role, setRole] = useState<Role>(() => loadRole());
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [theme, setTheme] = useState<Theme>(() => loadTheme());

  useEffect(() => {
    localStorage.setItem(ROLE_KEY, role);
  }, [role]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveTheme(theme);
    applyTheme(theme);
  }, [theme]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <header className="flex items-center justify-between border-b bg-white px-6 py-4 dark:border-gray-700 dark:bg-gray-800">
        <h1 className="text-lg font-semibold">Esports Practice Tasks</h1>
        <div className="flex items-center gap-3">
          <RoleToggle role={role} onChange={setRole} />
          <ThemeToggle theme={theme} onChange={setTheme} />
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-6 py-8">
        {role === 'coach' ? (
          <CoachView tasks={tasks} setTasks={setTasks} />
        ) : (
          <PlayerView tasks={tasks} setTasks={setTasks} />
        )}
      </main>
    </div>
  );
}
