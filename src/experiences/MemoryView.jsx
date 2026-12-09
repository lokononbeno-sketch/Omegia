import React, { useEffect, useState } from 'react';
import supabase from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import ExperienceHeader from './ExperienceHeader';

// MEMORY : chronologie consultable de tes propres publications et capsules. Lecture seule.
export default function MemoryView({ onBack }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    (async () => {
      const [posts, capsules] = await Promise.all([
        supabase.from('posts').select('id, body, created_at').eq('author_id', userId).order('created_at', { ascending: false }).limit(100),
        supabase.from('echo_capsules').select('id, title, created_at').eq('author_id', userId).order('created_at', { ascending: false }).limit(100)
      ]);
      if (!active) return;
      if (posts.error || capsules.error) return setError((posts.error || capsules.error).message);
      const merged = [
        ...(posts.data || []).map(p => ({ key: `p_${p.id}`, kind: 'Publication', text: p.body, at: p.created_at })),
        ...(capsules.data || []).map(c => ({ key: `c_${c.id}`, kind: 'Capsule ECHO', text: c.title, at: c.created_at }))
      ].sort((a, b) => new Date(b.at) - new Date(a.at));
      setItems(merged);
    })();
    return () => { active = false; };
  }, [userId]);

  return (
    <div className="max-w-xl mx-auto pb-24">
      <ExperienceHeader title="MEMORY" subtitle="Tes publications et capsules, par date" onBack={onBack} />
      {error && <p className="text-xs text-red-400 mb-3">{error}</p>}
      {items.length === 0 && !error && <p className="text-sm text-slate-500 text-center">Rien à retrouver pour l'instant.</p>}
      <ol className="space-y-3">
        {items.map(it => (
          <li key={it.key} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-3">
            <div className="text-[11px] text-slate-400 flex justify-between">
              <span>{it.kind}</span>
              <span>{new Date(it.at).toLocaleDateString('fr-FR')}</span>
            </div>
            <p className="text-sm text-white mt-1 break-words">{it.text || '(sans texte)'}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-xs text-slate-500">Seul toi vois cette chronologie. Les capsules restent scellées jusqu'à leur date.</p>
    </div>
  );
}
