import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import supabase from '../lib/supabase';
import { fullName } from '../lib/utils';

const AuthContext = createContext({
  user: null,
  profile: null,
  loading: true,
  recovery: false,
  clearRecovery: () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recovery, setRecovery] = useState(false);

  const loadProfile = useCallback(async (uid) => {
    if (!uid) {
      setProfile(null);
      return;
    }
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle();
    const p = data || { id: uid };
    setProfile({ ...p, full_name: fullName(p), banner_url: p.cover_url || null });
  }, []);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      setUser(data.session?.user ?? null);
      await loadProfile(data.session?.user?.id);
      if (alive) setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
      // Pas d'appel Supabase directement dans ce rappel (risque de blocage) : on le reporte.
      setTimeout(() => loadProfile(session?.user?.id), 0);
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        recovery,
        clearRecovery: () => setRecovery(false),
        signOut,
        refreshProfile: () => loadProfile(user?.id),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
