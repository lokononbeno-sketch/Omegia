import { useEffect, useState } from 'react';
import supabase from './supabase';

// Membres actuellement connectés (Supabase Realtime Presence) + « vu à » (profiles.last_seen_at).
export function usePresence(me) {
  const [online, setOnline] = useState([]);
  useEffect(() => {
    if (!me) return undefined;
    const ch = supabase.channel('om-presence', { config: { presence: { key: me } } });
    ch.on('presence', { event: 'sync' }, () => setOnline(Object.keys(ch.presenceState())));
    ch.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') await ch.track({ at: Date.now() });
    });
    const beat = () => supabase.from('profiles').update({ last_seen_at: new Date().toISOString() }).eq('id', me).then(() => {});
    beat();
    const iv = setInterval(beat, 60000);
    const vis = () => { if (document.visibilityState === 'hidden') beat(); };
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(iv); document.removeEventListener('visibilitychange', vis); supabase.removeChannel(ch); };
  }, [me]);
  return online;
}
