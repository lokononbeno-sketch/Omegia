import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Flag, Plus, Send, Trash2, Users } from 'lucide-react';
import supabase from '../../lib/supabase';
import { avatarUrl, fullName, timeAgo } from '../../lib/utils';

const KINDS = {
  group: {
    table: 'groups', link: 'group_members', idCol: 'group_id', posts: 'group_posts', Icon: Users,
    noun: 'groupe', create: 'Créer un groupe', join: 'Rejoindre', leave: 'Quitter', count: 'membre',
    empty: 'Aucun groupe pour le moment. Crée le premier !', canPost: (item, joined) => joined,
    postHint: 'Écris dans le groupe…', onlyOwnerHint: 'Rejoins le groupe pour publier.',
  },
  page: {
    table: 'pages', link: 'page_follows', idCol: 'page_id', posts: 'page_posts', Icon: Flag,
    noun: 'page', create: 'Créer une page', join: 'Suivre', leave: 'Ne plus suivre', count: 'abonné',
    empty: 'Aucune page pour le moment. Crée la première !', canPost: (item, joined, me) => item.created_by === me,
    postHint: 'Publie sur ta page…', onlyOwnerHint: 'Seul le créateur de la page peut publier.', hasCategory: true,
  },
};

async function withAuthors(rows) {
  const ids = [...new Set(rows.map((r) => r.author_id).filter(Boolean))];
  if (!ids.length) return rows;
  const { data } = await supabase.from('profiles').select('*').in('id', ids);
  const map = Object.fromEntries((data || []).map((p) => [p.id, p]));
  return rows.map((r) => ({ ...r, author: map[r.author_id] }));
}

function Detail({ cfg, item, me, joined, onBack, onToggle, onDeleted }) {
  const [posts, setPosts] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.from(cfg.posts).select('*').eq(cfg.idCol, item.id).order('created_at', { ascending: false }).limit(60);
    setPosts(await withAuthors(data || []));
  }, [cfg, item.id]);

  useEffect(() => { load(); }, [load]);

  const publish = async () => {
    const body = text.trim();
    if (!body) return;
    setBusy(true);
    setErr('');
    const { error } = await supabase.from(cfg.posts).insert({ [cfg.idCol]: item.id, body });
    setBusy(false);
    if (error) { setErr('Publication refusée : ' + error.message); return; }
    setText('');
    load();
  };

  const removePost = async (id) => {
    await supabase.from(cfg.posts).delete().eq('id', id);
    load();
  };

  const removeAll = async () => {
    if (!window.confirm('Supprimer ce ' + cfg.noun + ' définitivement ?')) return;
    await supabase.from(cfg.posts).delete().eq(cfg.idCol, item.id);
    await supabase.from(cfg.link).delete().eq(cfg.idCol, item.id);
    const { error } = await supabase.from(cfg.table).delete().eq('id', item.id);
    if (error) { setErr('Suppression impossible : ' + error.message); return; }
    onDeleted();
  };

  const canPost = cfg.canPost(item, joined, me);

  return (
    <div className='space-y-4'>
      <button type='button' onClick={onBack} className='flex items-center gap-1.5 text-sm text-slate-400 hover:text-white'><ArrowLeft className='w-4 h-4' />Retour</button>
      <div className='bg-slate-900 border border-purple-500/30 rounded-2xl p-4'>
        <div className='flex items-start gap-3'>
          <span className='p-3 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white'><cfg.Icon className='w-6 h-6' /></span>
          <div className='min-w-0 flex-1'>
            <h3 className='font-extrabold text-white break-words'>{item.name}</h3>
            {item.category && <div className='text-[11px] text-cyan-300'>{item.category}</div>}
            <div className='text-[11px] text-slate-500'>{item.members.length} {cfg.count}{item.members.length > 1 ? 's' : ''}</div>
          </div>
        </div>
        {item.description && <p className='mt-3 text-sm text-slate-300 whitespace-pre-wrap break-words'>{item.description}</p>}
        <div className='mt-3 flex gap-2'>
          <button type='button' onClick={() => onToggle(item)} className={`px-4 py-2 rounded-xl text-sm font-bold ${joined ? 'bg-slate-800 text-slate-200' : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'}`}>{joined ? cfg.leave : cfg.join}</button>
          {item.created_by === me && <button type='button' onClick={removeAll} className='px-3 py-2 rounded-xl bg-slate-800 text-red-300 text-sm' title='Supprimer'><Trash2 className='w-4 h-4' /></button>}
        </div>
      </div>

      {canPost ? (
        <div className='bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-2'>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={2000} placeholder={cfg.postHint} className='w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 resize-none' />
          {err && <div className='text-xs text-red-300'>{err}</div>}
          <div className='flex justify-end'>
            <button type='button' onClick={publish} disabled={busy || !text.trim()} className='px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-50 text-white text-sm font-bold flex items-center gap-2'><Send className='w-4 h-4' />Publier</button>
          </div>
        </div>
      ) : (
        <div className='text-center text-xs text-slate-500'>{cfg.onlyOwnerHint}</div>
      )}

      {posts.length === 0 ? (
        <div className='text-center py-8 bg-slate-900/50 rounded-2xl border border-slate-800 text-xs text-slate-500'>Aucune publication.</div>
      ) : (
        <div className='space-y-3'>
          {posts.map((p) => (
            <div key={p.id} className='bg-slate-900 border border-slate-800 rounded-2xl p-3'>
              <div className='flex items-center gap-3'>
                <img src={avatarUrl(p.author)} alt='' className='w-9 h-9 rounded-full object-cover' />
                <div className='min-w-0 flex-1'>
                  <div className='text-sm font-semibold text-white truncate'>{fullName(p.author)}</div>
                  <div className='text-[11px] text-slate-500'>{timeAgo(p.created_at)}</div>
                </div>
                {p.author_id === me && <button type='button' onClick={() => removePost(p.id)} className='p-2 text-slate-500 hover:text-red-400' title='Supprimer'><Trash2 className='w-4 h-4' /></button>}
              </div>
              <p className='mt-2 text-sm text-slate-100 whitespace-pre-wrap break-words'>{p.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Community({ kind, me }) {
  const cfg = KINDS[kind];
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from(cfg.table).select(`*, members:${cfg.link}(user_id)`).order('created_at', { ascending: false }).limit(100);
    if (error) setErr('Chargement impossible : ' + error.message);
    setItems(data || []);
    setLoading(false);
  }, [cfg]);

  useEffect(() => { setLoading(true); setOpenId(null); load(); }, [load]);

  const isJoined = (item) => item.members.some((m) => m.user_id === me);

  const toggle = async (item) => {
    setErr('');
    const q = isJoined(item)
      ? supabase.from(cfg.link).delete().eq(cfg.idCol, item.id).eq('user_id', me)
      : supabase.from(cfg.link).insert({ [cfg.idCol]: item.id, user_id: me });
    const { error } = await q;
    if (error) setErr('Action refusée : ' + error.message);
    load();
  };

  const create = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) { setErr('Le nom doit avoir au moins 2 caractères.'); return; }
    setBusy(true);
    setErr('');
    const row = { name: name.trim(), description: desc.trim() || null };
    if (cfg.hasCategory) row.category = category.trim() || null;
    const { data, error } = await supabase.from(cfg.table).insert(row).select().single();
    if (error) { setBusy(false); setErr('Création impossible : ' + error.message); return; }
    await supabase.from(cfg.link).insert({ [cfg.idCol]: data.id, user_id: me, role: 'admin' });
    setBusy(false);
    setCreating(false);
    setName(''); setDesc(''); setCategory('');
    await load();
    setOpenId(data.id);
  };

  const open = items.find((i) => i.id === openId);
  if (open) {
    return <Detail cfg={cfg} item={open} me={me} joined={isJoined(open)} onBack={() => setOpenId(null)} onToggle={toggle} onDeleted={() => { setOpenId(null); load(); }} />;
  }

  const inputCls = 'w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500';

  return (
    <div className='space-y-3'>
      {err && <div className='p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300'>{err}</div>}
      {creating ? (
        <form onSubmit={create} className='bg-slate-900 border border-purple-500/30 rounded-2xl p-3 space-y-2'>
          <input className={inputCls} placeholder={'Nom du ' + cfg.noun} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
          {cfg.hasCategory && <input className={inputCls} placeholder='Catégorie (facultatif)' value={category} onChange={(e) => setCategory(e.target.value)} maxLength={60} />}
          <textarea className={inputCls + ' resize-none'} rows={2} placeholder='Description (facultatif)' value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={500} />
          <div className='flex gap-2'>
            <button type='submit' disabled={busy} className='flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-60 text-white text-sm font-bold'>{busy ? 'Création…' : 'Créer'}</button>
            <button type='button' onClick={() => setCreating(false)} className='px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm'>Annuler</button>
          </div>
        </form>
      ) : (
        <button type='button' onClick={() => setCreating(true)} className='w-full py-2.5 rounded-xl border border-dashed border-purple-500/50 text-purple-300 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-purple-950/30'><Plus className='w-4 h-4' />{cfg.create}</button>
      )}

      {loading ? (
        <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div>
      ) : items.length === 0 ? (
        <div className='text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 text-xs text-slate-500'>{cfg.empty}</div>
      ) : (
        <div className='bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800 overflow-hidden'>
          {items.map((it) => {
            const joined = isJoined(it);
            return (
              <div key={it.id} className='flex items-center gap-3 p-3'>
                <button type='button' onClick={() => setOpenId(it.id)} className='flex items-center gap-3 min-w-0 flex-1 text-left'>
                  <span className='p-2.5 rounded-xl bg-slate-800 text-purple-300'><cfg.Icon className='w-5 h-5' /></span>
                  <span className='min-w-0'>
                    <span className='block text-sm font-semibold text-white truncate'>{it.name}</span>
                    <span className='block text-[11px] text-slate-500 truncate'>{it.members.length} {cfg.count}{it.members.length > 1 ? 's' : ''}{it.category ? ' · ' + it.category : ''}</span>
                  </span>
                </button>
                <button type='button' onClick={() => toggle(it)} className={`px-3 py-1.5 rounded-full text-xs font-bold flex-shrink-0 ${joined ? 'bg-slate-800 text-slate-300' : 'bg-purple-600 text-white'}`}>{joined ? cfg.leave : cfg.join}</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function GroupsPages({ currentUser, initialKind = 'group' }) {
  const [kind, setKind] = useState(initialKind);
  const me = currentUser?.id;
  return (
    <div className='max-w-xl mx-auto space-y-4 text-slate-100'>
      <h2 className='flex items-center gap-2 text-lg font-extrabold text-white'><Users className='w-5 h-5 text-purple-400' />Groupes et pages</h2>
      <div className='flex bg-slate-900 border border-slate-800 rounded-xl p-1'>
        {[['group', 'Groupes'], ['page', 'Pages']].map(([id, label]) => (
          <button key={id} type='button' onClick={() => setKind(id)} className={`flex-1 py-2 rounded-lg text-sm font-bold ${kind === id ? 'bg-purple-600 text-white' : 'text-slate-400'}`}>{label}</button>
        ))}
      </div>
      <Community key={kind} kind={kind} me={me} />
    </div>
  );
}
