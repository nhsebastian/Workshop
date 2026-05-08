import type { Entry } from '../lib/entries';

type Props = {
  entries: Entry[];
  onRemove: (id: string) => void;
};

export default function EntryList({ entries, onRemove }: Props) {
  if (entries.length === 0) {
    return <p className="text-gray-500 italic">No entries yet today.</p>;
  }
  return (
    <ul className="divide-y divide-gray-200 rounded border border-gray-200">
      {entries.map((e) => (
        <li key={e.id} className="flex items-center justify-between px-3 py-2">
          <span>{e.name}</span>
          <span className="flex items-center gap-3">
            <span className="font-mono">{e.calories} cal</span>
            <button
              onClick={() => onRemove(e.id)}
              className="text-sm text-red-600 hover:underline"
            >
              Remove
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
}
