import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { supabase, type Profile } from './lib/supabase';
import { getMyProfile } from './lib/profiles';
import SignIn from './auth/SignIn';
import SignUp from './auth/SignUp';
import CoachBoard from './coach/CoachBoard';
import PlayerBoard from './player/PlayerBoard';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setProfile(null); setLoading(false); return; }
    setLoading(true);
    getMyProfile(supabase).then(p => { setProfile(p); setLoading(false); });
  }, [session]);

  async function signOut() {
    await supabase.auth.signOut();
  }

  if (loading) return <div className="p-6">Loading…</div>;

  return (
    <div className="min-h-screen">
      {session && (
        <header className="flex items-center justify-between p-4 border-b bg-white">
          <div className="font-semibold">Esports Todo</div>
          <div className="text-sm flex items-center gap-3">
            {profile && <span>{profile.display_name} ({profile.role})</span>}
            <button onClick={signOut} className="underline">Sign out</button>
          </div>
        </header>
      )}
      <Routes>
        <Route path="/sign-in" element={session ? <Navigate to="/" /> : <SignIn />} />
        <Route path="/sign-up" element={session ? <Navigate to="/" /> : <SignUp />} />
        <Route
          path="/"
          element={
            !session ? <Navigate to="/sign-in" /> :
            !profile ? <div className="p-6">No profile — please sign out and try again.</div> :
            profile.role === 'coach' ? <CoachBoard coach={profile} /> :
            <PlayerBoard player={profile} />
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}
