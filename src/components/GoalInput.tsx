import { useState } from 'react';

type Props = {
  goal: number | null;
  onChange: (goal: number | null) => void;
};

export default function GoalInput({ goal, onChange }: Props) {
  const [value, setValue] = useState(goal?.toString() ?? '');

  function commit() {
    const n = parseInt(value, 10);
    if (isNaN(n) || n <= 0) {
      onChange(null);
      setValue('');
    } else {
      onChange(n);
    }
  }

  return (
    <label className="flex items-center gap-2 text-sm text-gray-600">
      Daily goal
      <input
        type="number"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        placeholder="e.g. 2000"
        className="w-28 rounded border border-gray-300 px-2 py-1"
        min={0}
      />
    </label>
  );
}
