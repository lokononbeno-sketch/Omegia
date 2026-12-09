import React, { useEffect, useState } from 'react';
import supabase from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import ExperienceHeader from './ExperienceHeader';

// UNIVERSAL INBOX : un seul endroit pour demandes de contact et pokes non lus, avec accès direct.
export default function InboxView({ onBack, setActiveTab }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [requests, setRequests] = useState([]);
  const [pokes, setPokes] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    (async () => {
      const [req, pk] = await Promise.all([
        supabase.from('friend_requests').select('id, sender_id, created_at').eq('recipient_id', userId).eq('status', 'pending').order('created_at', { ascending: false }).limit(50),
        supabase.from('omegia_pokes').select('id', { count: 'exact', head: true }).eq('recipient_id', userId).is('seen_at', null)
      ]);
      if (!active) return;
      if (req.error || pk.error) return setError((req.error || pk.error).message);
      setRequests(req.data || []);
      setPokes(pk.count || 0);
    })();
    return () => { active = false; };
  }, [userId]);

  const total = requests.length + pokes;

  return (
    <div className="max-w-xl mx-auto pb-24">
      <ExperienceHeader title="INBOX" subtitle={total ? `${total} élément(s) à voir` : 'Tout est à jour'} onBack={onBack} />
      {error && <p className="text-xs text-red-400 mb-3">{error}</p>}
      <div className="space-y-3">
        <button onClick={() => setActiveTab('friends')} className="w-full text-left bg-slate-900/60 border border-cyan-500/30 rounded-2xl p-4">
          <div className="font-bold text-white">Demandes de contact</div>
          <div className="text-xs text-slate-400">{requests.length} en attente</div>
        </button>
        <button onClick={() => setActiveTab('pokes')} className="w-full text-left bg-slate-900/60 border border-amber-500/30 rounded-2xl p-4">
          <div className="font-bold text-white">Pokes non lus</div>
          <div className="text-xs text-slate-400">{pokes} nouveau(x)</div>
        </button>
        <button onClick={() => setActiveTab('notifications')} className="w-full text-left bg-slate-900/60 border border-purple-500/30 rounded-2xl p-4">
          <div className="font-bold text-white">Toutes les notifications</div>
          <div className="text-xs text-slate-400">Activité récente</div>
        </button>
      </div>
    </div>
  );
}
