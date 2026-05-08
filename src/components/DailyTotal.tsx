type Props = {
  total: number;
  goal: number | null;
};

export default function DailyTotal({ total, goal }: Props) {
  const pct = goal && goal > 0 ? Math.min(100, (total / goal) * 100) : 0;
  return (
    <div className="rounded bg-gray-50 p-4">
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-gray-500">Today</span>
        <span className="text-2xl font-semibold">
          {total}
          {goal ? <span className="text-base text-gray-500"> / {goal}</span> : null} cal
        </span>
      </div>
      {goal ? (
        <div className="mt-2 h-2 w-full rounded bg-gray-200">
          <div
            className={`h-2 rounded ${total > goal ? 'bg-red-500' : 'bg-emerald-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
