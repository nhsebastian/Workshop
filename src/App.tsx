import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { getUserId } from './lib/userId';
import {
  addEntry,
  listToday,
  removeEntry,
  type Entry,
} from './lib/entries';
import EntryForm from './components/EntryForm';
import EntryList from './components/EntryList';
import DailyTotal from './components/DailyTotal';
import GoalInput from './components/GoalInput';

const GOAL_KEY = 'calorie_tracker_daily_goal';

function startOfLocalDay(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function App() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [goal, setGoal] = useState<number | null>(() => {
    const raw = localStorage.getItem(GOAL_KEY);
    const n = raw ? parseInt(raw, 10) : NaN;
    return isNaN(n) ? null : n;
  });
  const [error, setError] = useState<string | null>(null);
  const userId = getUserId();

  useEffect(() => {
    listToday(supabase, userId, startOfLocalDay())
      .then(setEntries)
      .catch((e) => setError(String(e.message ?? e)));
  }, [userId]);

  function updateGoal(g: number | null) {
    setGoal(g);
    if (g === null) localStorage.removeItem(GOAL_KEY);
    else localStorage.setItem(GOAL_KEY, String(g));
  }

  async function handleAdd(name: string, calories: number) {
    try {
      const row = await addEntry(supabase, userId, name, calories);
      setEntries((prev) => [row, ...prev]);
    } catch (e: any) {
      setError(String(e.message ?? e));
    }
  }

  async function handleRemove(id: string) {
    let prev: Entry[] = [];
    setEntries((cur) => {
      prev = cur;
      return cur.filter((e) => e.id !== id);
    });
    try {
      await removeEntry(supabase, id);
    } catch (e: any) {
      setError(String(e.message ?? e));
      setEntries(prev);
    }
  }

  const total = entries.reduce((sum, e) => sum + e.calories, 0);

  return (
    <div className="mx-auto max-w-xl p-6 space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Calorie Tracker</h1>
        <GoalInput goal={goal} onChange={updateGoal} />
      </header>

      <DailyTotal total={total} goal={goal} />
      <EntryForm onAdd={handleAdd} />
      <EntryList entries={entries} onRemove={handleRemove} />

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
