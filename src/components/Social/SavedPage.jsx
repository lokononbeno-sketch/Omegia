import { useCallback, useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import supabase from '../../lib/supabase';
import PostCard from '../Feed/PostCard';

export default function SavedPage({ currentUser, onOpenProfile }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('saved_posts')
      .select('created_at, post:posts(*, author:profiles!author_id(*), reactions:post_reactions(user_id,reaction), comments:post_comments(count))')
      .order('created_at', { ascending: false })
      .limit(100);
    setItems((data || []).map((r) => r.post).filter(Boolean));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className='max-w-xl mx-auto space-y-4 text-slate-100'>
      <h2 className='flex items-center gap-2 text-lg font-extrabold text-white'><Bookmark className='w-5 h-5 text-amber-400' />Enregistrements</h2>
      {loading ? (
        <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div>
      ) : items.length === 0 ? (
        <div className='text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 text-xs text-slate-500'>Rien d’enregistré. Touche le signet sous une publication pour la retrouver ici.</div>
      ) : (
        <div className='space-y-4'>
          {items.map((p) => <PostCard key={p.id} post={p} currentUser={currentUser} onChanged={load} onOpenProfile={onOpenProfile} />)}
        </div>
      )}
    </div>
  );
}
