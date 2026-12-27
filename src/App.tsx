import { useEffect } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AuthScreen } from '@/components/AuthScreen';
import { HubShell } from '@/components/HubShell';
import { supabase } from '@/lib/supabase';

function Root() {
  const { sessionUser, loading } = useAuth();

  useEffect(() => {
    document.title = 'SocialHub — All your platforms, one workspace';
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-white/10">
            <span className="text-2xl font-bold text-white">S</span>
          </div>
          <p className="text-sm text-gray-400">Loading SocialHub…</p>
        </div>
      </div>
    );
  }

  if (!sessionUser) {
    return <AuthScreen />;
  }

  return <HubShell />;
}

export default function App() {
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange(() => undefined);
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <AuthProvider>
      <Root />
    </AuthProvider>
  );
}
