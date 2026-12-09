import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import supabase from '../../lib/supabase';
import { avatarUrl, fullName } from '../../lib/utils';
import PostCard from '../Feed/PostCard';

const esc = (s) => s.trim().replace(/[%,()_\\]/g, ' ');

// Recherche globale : membres, publications, pages et groupes.
export default function SearchPage({ currentUser, onOpenProfile, onNavigate }) {
  const [q, setQ] = useState('');
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = esc(q);
    if (t.length < 2) { setRes(null); return undefined; }
    setBusy(true);
    const h = setTimeout(async () => {
      const [m, p, pg, g] = await Promise.all([
        supabase.from('profiles').select('*').or(`first_name.ilike.%${t}%,last_name.ilike.%${t}%,username.ilike.%${t}%`).limit(10),
        supabase.from('posts').select('*, author:profiles!author_id(*), reactions:post_reactions(user_id,reaction), comments:post_comments(count)').ilike('body', `%${t}%`).order('created_at', { ascending: false }).limit(5),
        supabase.from('pages').select('id,name,category').ilike('name', `%${t}%`).limit(5),
        supabase.from('groups').select('id,name').ilike('name', `%${t}%`).limit(5),
      ]);
      setRes({ members: m.data || [], posts: p.data || [], pages: pg.data || [], groups: g.data || [] });
      setBusy(false);
    }, 350);
    return () => clearTimeout(h);
  }, [q]);

  const none = res && !res.members.length && !res.posts.length && !res.pages.length && !res.groups.length;
  const title = (t) => <h3 className='text-sm font-bold text-slate-300 px-1 mt-4 mb-2'>{t}</h3>;

  return (
    <div className='max-w-xl mx-auto text-slate-100'>
      <div className='relative'>
        <Search className='absolute left-3.5 top-3 w-5 h-5 text-slate-500' />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder='Rechercher sur OMEGIA…' className='w-full bg-slate-900 border border-slate-800 rounded-full py-2.5 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500' />
      </div>
      {!res && <div className='text-center text-xs text-slate-500 mt-8'>{busy ? 'Recherche…' : 'Tape au moins 2 lettres : membres, publications, pages, groupes.'}</div>}
      {none && <div className='text-center text-xs text-slate-500 mt-8'>Aucun résultat.</div>}
      {res && res.members.length > 0 && (
        <>
          {title('Membres')}
          <div className='bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800 overflow-hidden'>
            {res.members.map((p) => (
              <button key={p.id} type='button' onClick={() => onOpenProfile(p)} className='w-full flex items-center gap-3 p-3 text-left hover:bg-slate-800'>
                <img src={avatarUrl(p)} alt='' className='w-10 h-10 rounded-full object-cover' />
                <span className='min-w-0'><span className='block text-sm font-semibold truncate'>{fullName(p)}</span>{p.username && <span className='block text-[11px] text-slate-400'>@{p.username}</span>}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {res && res.pages.length > 0 && (
        <>
          {title('Pages')}
          <div className='bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800 overflow-hidden'>
            {res.pages.map((p) => <button key={p.id} type='button' onClick={() => onNavigate('groups', 'page')} className='w-full p-3 text-left text-sm hover:bg-slate-800'>{p.name}{p.category ? <span className='text-[11px] text-slate-500'> · {p.category}</span> : null}</button>)}
          </div>
        </>
      )}
      {res && res.groups.length > 0 && (
        <>
          {title('Groupes')}
          <div className='bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800 overflow-hidden'>
            {res.groups.map((g) => <button key={g.id} type='button' onClick={() => onNavigate('groups', 'group')} className='w-full p-3 text-left text-sm hover:bg-slate-800'>{g.name}</button>)}
          </div>
        </>
      )}
      {res && res.posts.length > 0 && (
        <>
          {title('Publications')}
          <div className='space-y-4'>
            {res.posts.map((p) => <PostCard key={p.id} post={p} currentUser={currentUser} onChanged={() => {}} onOpenProfile={onOpenProfile} />)}
          </div>
        </>
      )}
    </div>
  );
}
