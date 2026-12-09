import { useCallback, useEffect, useState } from 'react';
import { History } from 'lucide-react';
import supabase from '../../lib/supabase';
import PostCard from '../Feed/PostCard';

// Souvenirs : tes publications faites à la même date, les années précédentes.
export default function MemoriesPage({ currentUser, onOpenProfile }) {
  const me = currentUser?.id;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('posts')
      .select('*, author:profiles!author_id(*), reactions:post_reactions(user_id,reaction), comments:post_comments(count)')
      .eq('author_id', me)
      .order('created_at', { ascending: false })
      .limit(500);
    const now = new Date();
    setItems((data || []).filter((p) => {
      const d = new Date(p.created_at);
      return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() < now.getFullYear();
    }));
    setLoading(false);
  }, [me]);

  useEffect(() => { load(); }, [load]);

  const years = (p) => {
    const n = new Date().getFullYear() - new Date(p.created_at).getFullYear();
    return `Il y a ${n} an${n > 1 ? 's' : ''}`;
  };

  return (
    <div className='max-w-xl mx-auto space-y-4 text-slate-100'>
      <h2 className='flex items-center gap-2 text-lg font-extrabold text-white'><History className='w-5 h-5 text-sky-400' />Souvenirs</h2>
      {loading ? (
        <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div>
      ) : items.length === 0 ? (
        <div className='text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 text-xs text-slate-500'>Aucun souvenir pour aujourd’hui.</div>
      ) : (
        <div className='space-y-4'>
          {items.map((p) => (
            <div key={p.id} className='space-y-1.5'>
              <div className='text-xs font-semibold text-sky-300 px-1'>{years(p)}</div>
              <PostCard post={p} currentUser={currentUser} onChanged={load} onOpenProfile={onOpenProfile} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
