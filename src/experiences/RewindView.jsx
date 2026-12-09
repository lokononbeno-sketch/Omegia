import React, { useEffect, useState } from 'react';
import supabase from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import ExperienceHeader from './ExperienceHeader';

// REWIND : récapitulatif personnel de l'année en cours. Calculé à partir de tes propres données.
export default function RewindView({ onBack }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const year = new Date().getFullYear();

  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    (async () => {
      const start = new Date(year, 0, 1).toISOString();
      const [posts, capsules, streak] = await Promise.all([
        supabase.from('posts').select('id', { count: 'exact', head: true }).eq('author_id', userId).gte('created_at', start),
        supabase.from('echo_capsules').select('id', { count: 'exact', head: true }).eq('author_id', userId).gte('created_at', start),
        supabase.from('user_streaks').select('current_streak, best_streak').eq('user_id', userId).maybeSingle()
      ]);
      if (!active) return;
      if (posts.error || capsules.error || streak.error) return setError((posts.error || capsules.error || streak.error).message);
      setStats({
        posts: posts.count || 0,
        capsules: capsules.count || 0,
        best: streak.data?.best_streak || 0,
        current: streak.data?.current_streak || 0
      });
    })();
    return () => { active = false; };
  }, [userId, year]);

  const card = (label, value) => (
    <div className="bg-slate-900/70 border border-pink-500/30 rounded-2xl p-4 text-center">
      <div className="text-3xl font-black text-white">{value}</div>
      <div className="text-xs text-slate-400 mt-1">{label}</div>
    </div>
  );

  return (
    <div className="max-w-xl mx-auto pb-24">
      <ExperienceHeader title="REWIND" subtitle={`Ton ${year} sur OMEGIA`} onBack={onBack} />
      {error && <p className="text-xs text-red-400 mb-3">{error}</p>}
      {stats ? (
        <div className="grid grid-cols-2 gap-3">
          {card('publications', stats.posts)}
          {card('capsules créées', stats.capsules)}
          {card('série actuelle (jours)', stats.current)}
          {card('meilleure série (jours)', stats.best)}
        </div>
      ) : (
        !error && <p className="text-sm text-slate-500 text-center">Calcul de ton récapitulatif…</p>
      )}
      <p className="mt-6 text-xs text-slate-500">Seuls les chiffres sont affichés. Rien n'est publié sans ton accord.</p>
    </div>
  );
}
