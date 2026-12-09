import { useEffect, useState } from 'react';
import supabase from './supabase';

export const NEWS_CATS = [
  ['all', 'Tout'],
  ['benin', '🇧🇯 Bénin'],
  ['afrique', 'Afrique'],
  ['monde', 'Monde'],
  ['sport', '⚽ Sport'],
  ['economie', 'Économie'],
  ['tech', 'Tech'],
];
export const catLabel = (id) => (NEWS_CATS.find((c) => c[0] === id) || [id, id])[1];

// Charge les dernières actualités (remplies toutes les 20 minutes par la fonction fetch-news) et les rafraîchit toutes les 5 minutes.
export function useNews() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data } = await supabase.from('news').select('*').order('published_at', { ascending: false }).limit(120);
      if (alive) { setNews(data || []); setLoading(false); }
    };
    load();
    const t = setInterval(load, 300000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  return { news, loading };
}
