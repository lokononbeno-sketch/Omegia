import React, { useEffect, useMemo, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import supabase from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import ExperienceHeader from './ExperienceHeader';

// Positions purement symboliques : aucune localisation n'est utilisée.
function placeContacts(contacts) {
  const inner = contacts.slice(0, 6);
  const outer = contacts.slice(6);
  const place = (group, radius, offset) =>
    group.map((c, i) => {
      const angle = (i / Math.max(group.length, 1)) * Math.PI * 2 - Math.PI / 2 + offset;
      return { ...c, x: 50 + radius * Math.cos(angle), y: 50 + radius * Math.sin(angle) };
    });
  return [...place(inner, 30, 0), ...place(outer, 44, Math.PI / 12)];
}

const displayName = (p) => `${p.first_name || ''} ${p.last_name || ''}`.trim() || p.username || 'Membre';

export default function OrbitView({ onBack, setActiveTab }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [friends, setFriends] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  // Seuls les contacts acceptés apparaissent (table friend_requests, filtrée par RLS).
  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    (async () => {
      const { data: rels, error: relErr } = await supabase
        .from('friend_requests')
        .select('sender_id, recipient_id')
        .eq('status', 'accepted');
      if (!active) return;
      if (relErr) {
        setLoadError(relErr.message);
        return;
      }
      const ids = [...new Set((rels || []).map(r => (r.sender_id === userId ? r.recipient_id : r.sender_id)))];
      if (ids.length === 0) {
        setFriends([]);
        return;
      }
      const { data: people, error: pErr } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, username, avatar_url, bio, work')
        .in('id', ids);
      if (!active) return;
      if (pErr) setLoadError(pErr.message);
      else setFriends(people || []);
    })();
    return () => {
      active = false;
    };
  }, [userId]);

  const stars = useMemo(() => placeContacts(friends), [friends]);
  const selected = stars.find(s => s.id === selectedId);

  return (
    <div className="max-w-xl mx-auto pb-24">
      <ExperienceHeader
        title="ORBIT"
        subtitle="La constellation de tes contacts acceptés"
        onBack={onBack}
      />

      <div className="relative w-full aspect-square max-w-sm mx-auto rounded-3xl bg-gradient-to-b from-nebula-midnight to-slate-950 border border-purple-500/30 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 w-16 h-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center font-black text-white shadow-lg shadow-purple-600/40">
          Ω
        </div>

        {stars.map(star => (
          <button
            key={star.id}
            onClick={() => setSelectedId(star.id)}
            style={{ left: `${star.x}%`, top: `${star.y}%`, transform: 'translate(-50%, -50%)' }}
            className={`absolute w-12 h-12 rounded-full overflow-hidden border-2 bg-slate-800 transition-transform hover:scale-110 ${
              selectedId === star.id ? 'border-cyan-300 ring-4 ring-cyan-400/30' : 'border-purple-400/60'
            }`}
            aria-label={`Ouvrir la fiche de ${displayName(star)}`}
          >
            {star.avatar_url && <img src={star.avatar_url} alt="" className="w-full h-full object-cover" />}
          </button>
        ))}
      </div>

      {loadError && <p className="mt-4 text-center text-xs text-red-400">{loadError}</p>}

      {selected ? (
        <div className="mt-6 bg-slate-900/80 border border-slate-700 rounded-2xl p-4 text-center">
          <div className="font-bold text-white">{displayName(selected)}</div>
          {selected.work && <div className="text-xs text-slate-400 mb-2">{selected.work}</div>}
          {selected.bio && <p className="text-sm text-slate-300 mb-4">{selected.bio}</p>}
          <button
            onClick={() => setActiveTab('chat')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-bold"
          >
            <MessageSquare className="w-4 h-4" /> Discuter
          </button>
        </div>
      ) : (
        <p className="mt-6 text-center text-sm text-slate-500">
          {friends.length === 0 && !loadError
            ? "Aucun contact accepté pour l'instant."
            : 'Touche un astre pour voir sa fiche.'}
        </p>
      )}
    </div>
  );
}
