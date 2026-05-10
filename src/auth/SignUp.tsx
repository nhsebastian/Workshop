import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { signUpWithProfile } from '../lib/profiles';
import type { Role } from '../lib/supabase';

export default function SignUp() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<Role>('player');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signUpWithProfile(supabase, { email, password, displayName, role });
      navigate('/');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign-up failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-sm mx-auto mt-16 space-y-3 p-6 bg-white rounded-xl shadow">
      <h1 className="text-xl font-semibold">Sign up</h1>
      <input className="w-full border p-2 rounded" placeholder="Display name" value={displayName} onChange={e => setDisplayName(e.target.value)} required />
      <input className="w-full border p-2 rounded" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
      <input className="w-full border p-2 rounded" type="password" placeholder="Password (8+ chars)" minLength={8} value={password} onChange={e => setPassword(e.target.value)} required />
      <select className="w-full border p-2 rounded" value={role} onChange={e => setRole(e.target.value as Role)}>
        <option value="player">I'm a player</option>
        <option value="coach">I'm a coach</option>
      </select>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button disabled={busy} className="w-full bg-slate-900 text-white p-2 rounded disabled:opacity-50">{busy ? '…' : 'Create account'}</button>
      <p className="text-sm">Already have one? <Link to="/sign-in" className="text-blue-600 underline">Sign in</Link></p>
    </form>
  );
}
