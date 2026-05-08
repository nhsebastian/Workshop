import { useState, type FormEvent } from 'react';

type Props = {
  onAdd: (name: string, calories: number) => Promise<void>;
};

export default function EntryForm({ onAdd }: Props) {
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cals = parseInt(calories, 10);
    if (!name.trim() || isNaN(cals) || cals < 0) return;
    setSubmitting(true);
    try {
      await onAdd(name.trim(), cals);
      setName('');
      setCalories('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        placeholder="Food"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="flex-1 rounded border border-gray-300 px-3 py-2"
      />
      <input
        type="number"
        placeholder="Calories"
        value={calories}
        onChange={(e) => setCalories(e.target.value)}
        min={0}
        className="w-32 rounded border border-gray-300 px-3 py-2"
      />
      <button
        type="submit"
        disabled={submitting}
        className="rounded bg-emerald-600 px-4 py-2 text-white disabled:opacity-50"
      >
        Add
      </button>
    </form>
  );
}
