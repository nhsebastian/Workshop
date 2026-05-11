export type Role = 'coach' | 'player';

type Props = {
  role: Role;
  onChange: (role: Role) => void;
};

export function RoleToggle({ role, onChange }: Props) {
  const base = 'px-3 py-1 text-sm rounded';
  const active = 'bg-blue-600 text-white';
  const inactive = 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200';
  return (
    <div className="inline-flex gap-2" role="tablist" aria-label="Role">
      <button
        type="button"
        className={`${base} ${role === 'coach' ? active : inactive}`}
        onClick={() => onChange('coach')}
        aria-pressed={role === 'coach'}
      >
        Coach
      </button>
      <button
        type="button"
        className={`${base} ${role === 'player' ? active : inactive}`}
        onClick={() => onChange('player')}
        aria-pressed={role === 'player'}
      >
        Player
      </button>
    </div>
  );
}
