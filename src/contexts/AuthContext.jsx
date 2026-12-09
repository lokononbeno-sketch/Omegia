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

  // Le profil ne doit jamais empêcher l'application de sortir de son écran de démarrage.
  const loadProfile = useCallback(async (uid) => {
    if (!uid) {
      setProfile(null);
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', uid)
        .maybeSingle();

      if (error) throw error;
      const p = data || { id: uid };
      const next = { ...p, full_name: fullName(p), banner_url: p.cover_url || null };
      setProfile(next);
      return next;
    } catch (error) {
      console.error('[OMEGIA] Échec du chargement du profil :', error);
      // Garder une identité minimale permet à l'interface de s'afficher
      // même si la table profiles est temporairement indisponible.
      const fallback = { id: uid, full_name: 'Membre OMEGIA', banner_url: null };
      setProfile(fallback);
      return fallback;
    }
  }, []);

  useEffect(() => {
    let alive = true;

    const initialize = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (!alive) return;

        const sessionUser = data.session?.user ?? null;
        setUser(sessionUser);
        await loadProfile(sessionUser?.id);
      } catch (error) {
        console.error('[OMEGIA] Initialisation de session impossible :', error);
        if (alive) {
          setUser(null);
          setProfile(null);
        }
      } finally {
        if (alive) setLoading(false);
      }
    };

    initialize();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!alive) return;
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);

      // Éviter une requête Supabase imbriquée dans le rappel d'authentification.
      setTimeout(() => {
        if (alive) loadProfile(sessionUser?.id);
      }, 0);
    });

    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setProfile(null);
    setUser(null);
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
