import { useEffect, useState } from 'react';
import { LayoutDashboard } from 'lucide-react';
import supabase from '../../lib/supabase';

function Tile({ label, value }) {
  return (
    <div className='bg-slate-900 border border-slate-800 rounded-2xl p-4'>
      <div className='text-2xl font-extrabold text-white'>{value}</div>
      <div className='text-xs text-slate-400 mt-1'>{label}</div>
    </div>
  );
}

// Tableau de bord personnel : chiffres de ton activité sur OMEGIA.
export default function DashboardPage({ currentUser, friendCount = 0 }) {
  const me = currentUser?.id;
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!me) return;
    (async () => {
      const now = new Date().toISOString();
      const [{ data: posts }, { count: statuses }, { count: stories }] = await Promise.all([
        supabase.from('posts').select('id, reactions:post_reactions(count), comments:post_comments(count)').eq('author_id', me),
        supabase.from('statuses').select('id', { count: 'exact', head: true }).eq('author_id', me).gt('expires_at', now),
        supabase.from('stories').select('id', { count: 'exact', head: true }).eq('author_id', me).gt('expires_at', now),
      ]);
      const list = posts || [];
      setStats({
        posts: list.length,
        reactions: list.reduce((n, p) => n + (p.reactions?.[0]?.count || 0), 0),
        comments: list.reduce((n, p) => n + (p.comments?.[0]?.count || 0), 0),
        statuses: statuses || 0,
        stories: stories || 0,
      });
    })();
  }, [me]);

  return (
    <div className='max-w-xl mx-auto space-y-4 text-slate-100'>
      <h2 className='flex items-center gap-2 text-lg font-extrabold text-white'><LayoutDashboard className='w-5 h-5 text-cyan-400' />Tableau de bord</h2>
      {!stats ? (
        <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div>
      ) : (
        <div className='grid grid-cols-2 gap-3'>
          <Tile label='Publications' value={stats.posts} />
          <Tile label='Réactions reçues' value={stats.reactions} />
          <Tile label='Commentaires reçus' value={stats.comments} />
          <Tile label='Ami(e)s' value={friendCount} />
          <Tile label='Stories actives' value={stats.stories} />
          <Tile label='Statuts actifs' value={stats.statuses} />
        </div>
      )}
    </div>
  );
}
