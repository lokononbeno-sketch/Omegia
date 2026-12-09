import { useEffect, useState } from 'react';
import { Bookmark, ChevronLeft, Heart, LayoutGrid, Pencil, Play, Plus } from 'lucide-react';
import supabase from '../../lib/supabase';
import { avatarUrl, fullName } from '../../lib/utils';
import { FILTERS } from '../../lib/reelFilters';

export const fmt = (n) => {
  const v = n || 0;
  if (v >= 1e6) return (v / 1e6).toFixed(1).replace('.', ',') + ' M';
  if (v >= 1e4) return (v / 1e3).toFixed(1).replace('.', ',') + ' K';
  return v.toLocaleString('fr-FR');
};

// Profil d'un créateur façon TikTok : nom, @pseudo, Suivis / Followers / J'aime, bio, onglets et grille de vidéos.
export default function ReelProfile({ userId, me, items, likes, follows, saved, onBack, onOpenReel, onToggleFollow, onEdit, onCreate }) {
  const self = userId === me;
  const [p, setP] = useState(null);
  const [counts, setCounts] = useState({ following: 0, followers: 0 });
  const [tab, setTab] = useState('videos');
  const [likedIds, setLikedIds] = useState([]);

  const loadCounts = () => Promise.all([
    supabase.from('creator_follows').select('creator_id', { count: 'exact', head: true }).eq('follower_id', userId),
    supabase.from('creator_follows').select('follower_id', { count: 'exact', head: true }).eq('creator_id', userId),
  ]).then(([a, b]) => setCounts({ following: a.count || 0, followers: b.count || 0 }));

  useEffect(() => {
    let off = false;
    setTab('videos');
    setP(null);
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle().then(({ data }) => { if (!off) setP(data); });
    loadCounts();
    return () => { off = true; };
  }, [userId]);

  useEffect(() => {
    if (tab !== 'liked' || !self) return;
    supabase.from('reel_likes').select('reel_id').eq('user_id', userId).then(({ data }) => setLikedIds((data || []).map((x) => x.reel_id)));
  }, [tab, userId]);

  const mine = items.filter((r) => r.author_id === userId);
  const totalLikes = mine.reduce((n, r) => n + (likes[r.id] || 0), 0);
  const list = tab === 'saved' ? items.filter((r) => saved.includes(r.id)) : tab === 'liked' ? items.filter((r) => likedIds.includes(r.id)) : mine;
  const following = follows.has(userId);
  const who = p || {};

  const toggle = async () => { await onToggleFollow(userId); loadCounts(); };

  const tabs = [['videos', LayoutGrid], ...(self ? [['saved', Bookmark], ['liked', Heart]] : [])];
  const emptyText = tab === 'saved' ? 'Aucune vidéo enregistrée.' : tab === 'liked' ? 'Aucune vidéo aimée.' : self ? 'Tu n’as pas encore publié de vidéo. Touche + pour commencer !' : 'Aucune vidéo pour le moment.';

  return (
    <div className='text-white min-h-full pb-6' style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className='flex items-center justify-between px-3 h-12'>
        <button type='button' onClick={onBack} aria-label='Retour' className='p-1'><ChevronLeft className='w-7 h-7' /></button>
        {self && <button type='button' onClick={onEdit} aria-label='Modifier le profil' className='p-1'><Pencil className='w-6 h-6' /></button>}
      </div>

      <div className='px-4 flex items-start justify-between gap-3'>
        <div className='min-w-0 pt-2'>
          <h2 className='text-3xl font-extrabold break-words leading-tight'>{fullName(who)}</h2>
          {who.username && <div className='mt-1 text-lg text-slate-400'>@{who.username}</div>}
        </div>
        <div className='relative flex-shrink-0'>
          <img src={avatarUrl(who)} alt='' className='w-28 h-28 rounded-full object-cover ring-2 ring-white/20 bg-slate-800' />
          {self && <button type='button' onClick={onCreate} aria-label='Créer une vidéo' className='absolute bottom-0 right-0 w-9 h-9 rounded-full bg-cyan-400 text-white flex items-center justify-center ring-2 ring-black'><Plus className='w-6 h-6' strokeWidth={3} /></button>}
        </div>
      </div>

      <div className='px-4 mt-5 flex gap-6'>
        <div><div className='text-2xl font-extrabold'>{fmt(counts.following)}</div><div className='text-slate-400'>Suivis</div></div>
        <div><div className='text-2xl font-extrabold'>{fmt(counts.followers)}</div><div className='text-slate-400'>Followers</div></div>
        <div><div className='text-2xl font-extrabold'>{fmt(totalLikes)}</div><div className='text-slate-400'>J’aime</div></div>
      </div>

      {who.bio && <p className='px-4 mt-4 text-lg whitespace-pre-line break-words'>{who.bio}</p>}

      {!self && (
        <div className='px-4 mt-4'>
          <button type='button' onClick={toggle} className={'w-full py-2.5 rounded-lg font-bold text-sm ' + (following ? 'bg-white/15 text-white' : 'bg-rose-600 text-white')}>{following ? 'Abonné' : 'S’abonner'}</button>
        </div>
      )}

      <div className='mt-5 flex border-b border-white/10'>
        {tabs.map(([k, Icon]) => (
          <button key={k} type='button' onClick={() => setTab(k)} aria-label={k} className={'flex-1 py-3 flex items-center justify-center border-b-2 ' + (tab === k ? 'border-white text-white' : 'border-transparent text-slate-500')}><Icon className='w-6 h-6' /></button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className='px-8 py-16 text-center text-sm text-slate-400'>{emptyText}</div>
      ) : (
        <div className='grid grid-cols-3 gap-px'>
          {list.map((r) => (
            <button key={r.id} type='button' onClick={() => onOpenReel(list.map((x) => x.id), r.id)} className='relative aspect-[3/4] bg-slate-900 overflow-hidden'>
              <video src={r.video_url + '#t=0.1'} muted playsInline preload='metadata' className='h-full w-full object-cover pointer-events-none' style={{ filter: FILTERS[r.filter] || 'none' }} />
              <span className='absolute bottom-1 left-1 flex items-center gap-1 text-sm font-bold drop-shadow'><Play className='w-4 h-4' fill='currentColor' />{fmt(r.views)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
