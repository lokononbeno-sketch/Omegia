import { useCallback, useEffect, useMemo, useState } from 'react';
import { Camera, Lock, Megaphone, MoreVertical, Pencil, Search, Send, Trash2, X } from 'lucide-react';
import supabase from '../../lib/supabase';
import { avatarUrl, fullName, mediaKind, uploadMedia } from '../../lib/utils';

const VIEWED_KEY = 'om-status-viewed';
const readViewed = () => {
  try { return new Set(JSON.parse(localStorage.getItem(VIEWED_KEY) || '[]')); } catch (e) { return new Set(); }
};
const saveViewed = (set) => {
  try { localStorage.setItem(VIEWED_KEY, JSON.stringify(Array.from(set).slice(-500))); } catch (e) { /* stockage indisponible */ }
};

const hhmm = (iso) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const when = (iso) => {
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return 'à l’instant';
  if (min < 60) return `il y a ${min} minute${min > 1 ? 's' : ''}`;
  return hhmm(iso);
};

const BACKS = [
  'linear-gradient(135deg,#7c3aed,#4f46e5)',
  'linear-gradient(135deg,#059669,#0d9488)',
  'linear-gradient(135deg,#db2777,#9333ea)',
  'linear-gradient(135deg,#d97706,#dc2626)',
  'linear-gradient(135deg,#0284c7,#4338ca)',
];
const backOf = (id) => {
  let h = 0;
  for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return BACKS[h % BACKS.length];
};

// Anneau segmenté autour de la photo : un segment par statut (vert = pas vu, gris = vu).
function Ring({ count, seen, src, color, size = 56 }) {
  const r = size / 2 - 2.5;
  const c = 2 * Math.PI * r;
  const n = Math.max(1, count);
  const part = c / n;
  const dash = Math.max(part - (n > 1 ? 5 : 0), 2);
  const segs = [];
  for (let i = 0; i < n; i += 1) {
    segs.push(
      <circle
        key={i}
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill='none'
        strokeWidth='3'
        strokeLinecap='round'
        stroke={i < seen ? '#6b7280' : color}
        strokeDasharray={`${dash} ${c - dash}`}
        strokeDashoffset={-i * part}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    );
  }
  return (
    <span className='relative flex-shrink-0' style={{ width: size, height: size }}>
      <svg width={size} height={size} className='absolute inset-0'>{segs}</svg>
      <img src={src} alt='' className='absolute rounded-full object-cover' style={{ top: 6, left: 6, width: size - 12, height: size - 12 }} />
    </span>
  );
}

// Lecture plein écran des statuts d'un membre (toucher à droite = suivant, à gauche = précédent).
function Viewer({ group, me, onClose, onViewed, onDelete }) {
  const [list, setList] = useState(group.items);
  const [i, setI] = useState(() => {
    const first = group.items.findIndex((s) => !group.viewed.has(s.id));
    return first < 0 ? 0 : first;
  });
  const s = list[i];
  const timed = !!s && s.media_type !== 'video' && s.media_type !== 'audio';
  const next = () => { if (i + 1 < list.length) setI(i + 1); else onClose(); };
  const prev = () => setI(Math.max(0, i - 1));

  const [myR, setMyR] = useState(null);
  const [counts, setCounts] = useState({});
  useEffect(() => {
    if (!s) return;
    supabase.from('item_reactions').select('emoji,user_id').eq('kind', 'status').eq('item_id', s.id).then(({ data }) => {
      const c = {}; let mine = null;
      (data || []).forEach((x) => { c[x.emoji] = (c[x.emoji] || 0) + 1; if (x.user_id === me) mine = x.emoji; });
      setCounts(c); setMyR(mine);
    });
  }, [s && s.id]);
  const react = async (e) => {
    if (!s) return;
    const same = myR === e;
    setCounts((c) => {
      const n = { ...c };
      if (myR) n[myR] = Math.max(0, (n[myR] || 1) - 1);
      if (!same) n[e] = (n[e] || 0) + 1;
      return n;
    });
    setMyR(same ? null : e);
    if (same) await supabase.from('item_reactions').delete().eq('kind', 'status').eq('item_id', s.id).eq('user_id', me);
    else await supabase.from('item_reactions').upsert({ kind: 'status', item_id: s.id, user_id: me, emoji: e }, { onConflict: 'kind,item_id,user_id' });
  };

  useEffect(() => { if (!s) onClose(); }, [s]);
  useEffect(() => { if (s) onViewed(s.id); }, [s && s.id]);
  useEffect(() => {
    if (!timed) return undefined;
    const t = setTimeout(next, 5000);
    return () => clearTimeout(t);
  }, [i, list.length]);

  const remove = async () => {
    if (!window.confirm('Supprimer ce statut ?')) return;
    await onDelete(s.id);
    const rest = list.filter((x) => x.id !== s.id);
    setList(rest);
    setI(Math.min(i, Math.max(0, rest.length - 1)));
  };

  if (!s) return null;
  return (
    <div className='om-dark fixed inset-0 z-[80] bg-black flex flex-col text-white' style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <style>{'@keyframes omBar{from{width:0}to{width:100%}}'}</style>
      <div className='flex gap-1 px-2 pt-2'>
        {list.map((x, k) => (
          <span key={x.id} className='flex-1 h-[3px] rounded-full bg-white/30 overflow-hidden'>
            <span
              key={x.id + '-' + (k === i)}
              className='block h-full bg-white'
              style={k < i ? { width: '100%' } : k === i ? (timed ? { animation: 'omBar 5s linear forwards' } : { width: '100%' }) : { width: 0 }}
            />
          </span>
        ))}
      </div>
      <div className='flex items-center gap-3 px-3 py-2'>
        <img src={avatarUrl(group.author)} alt='' className='w-10 h-10 rounded-full object-cover' />
        <div className='min-w-0 flex-1'>
          <div className='text-sm font-semibold truncate'>{group.id === me ? 'Mon statut' : fullName(group.author)}</div>
          <div className='text-xs text-white/70'>{when(s.created_at)}</div>
        </div>
        {s.author_id === me && <button type='button' onClick={remove} className='p-2' title='Supprimer'><Trash2 className='w-5 h-5' /></button>}
        <button type='button' onClick={onClose} className='p-2' title='Fermer'><X className='w-6 h-6' /></button>
      </div>
      <div className='flex-1 relative flex items-center justify-center overflow-hidden' style={!s.media_url ? { background: backOf(s.id) } : undefined}>
        {s.media_url && s.media_type === 'image' && <img src={s.media_url} alt='' className='max-h-full max-w-full object-contain' />}
        {s.media_url && s.media_type === 'video' && <video src={s.media_url} controls autoPlay playsInline onEnded={next} className='max-h-full max-w-full' />}
        {s.media_url && s.media_type === 'audio' && <div className='px-6 w-full'><audio src={s.media_url} controls autoPlay onEnded={next} className='w-full' /></div>}
        {s.body && (s.media_url
          ? <p className='absolute bottom-0 inset-x-0 p-4 text-center text-[15px] bg-gradient-to-t from-black/70 to-transparent whitespace-pre-wrap break-words'>{s.body}</p>
          : <p className='px-8 text-center text-2xl font-semibold whitespace-pre-wrap break-words'>{s.body}</p>)}
        <button type='button' onClick={prev} aria-label='Précédent' className='absolute inset-y-0 left-0 w-[30%]' />
        <button type='button' onClick={next} aria-label='Suivant' className='absolute inset-y-0 right-0 w-[30%]' />
        <div className='absolute bottom-16 inset-x-0 z-10 flex justify-center gap-2'>
          {s.author_id === me
            ? (Object.entries(counts).filter(([, n]) => n > 0).length > 0 && <span className='px-3 py-1.5 rounded-full bg-black/50 text-sm'>{Object.entries(counts).filter(([, n]) => n > 0).map(([e, n]) => e + ' ' + n).join('   ')}</span>)
            : ['🔥', '😂', '😍', '😮', '👏'].map((e) => (
              <button key={e} type='button' onClick={() => react(e)} className={'w-11 h-11 rounded-full text-2xl flex items-center justify-center ' + (myR === e ? 'bg-white/40' : 'bg-black/40')}>{e}</button>
            ))}
        </div>
      </div>
    </div>
  );
}

// Création d'un statut : texte seul, ou photo / vidéo / audio avec légende.
function Composer({ file, busy, err, onClose, onPublish }) {
  const [text, setText] = useState('');
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const kind = file ? mediaKind(file) : 'text';
  const canSend = !busy && (kind !== 'text' || text.trim().length > 0);
  return (
    <div className='om-dark fixed inset-0 z-[80] flex flex-col text-white' style={{ background: kind === 'text' ? BACKS[0] : '#000', paddingTop: 'env(safe-area-inset-top)' }}>
      <div className='flex items-center justify-between p-3'>
        <button type='button' onClick={onClose} className='p-2 rounded-full bg-black/30'><X className='w-6 h-6' /></button>
      </div>
      <div className='flex-1 flex items-center justify-center px-4 overflow-hidden'>
        {kind === 'text' && <textarea autoFocus rows={6} value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder='Écris un statut' className='w-full bg-transparent text-center text-2xl font-semibold placeholder-white/60 focus:outline-none resize-none' />}
        {kind === 'image' && <img src={url} alt='' className='max-h-full max-w-full object-contain' />}
        {kind === 'video' && <video src={url} controls playsInline className='max-h-full max-w-full' />}
        {kind === 'audio' && <audio src={url} controls className='w-full' />}
        {kind === 'file' && <div className='text-sm text-center'>Choisis une photo, une vidéo ou un audio.</div>}
      </div>
      {err && <div className='px-4 py-2 text-xs text-red-200 text-center'>{err}</div>}
      <div className='flex items-center gap-2 p-3' style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}>
        {kind !== 'text'
          ? <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder='Ajouter une légende…' className='flex-1 rounded-full bg-[#1f2c34] px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none' />
          : <span className='flex-1' />}
        <button type='button' disabled={!canSend || kind === 'file'} onClick={() => onPublish(text)} className='w-12 h-12 rounded-full bg-emerald-500 disabled:opacity-40 flex items-center justify-center'>
          {busy ? '…' : <Send className='w-5 h-5' />}
        </button>
      </div>
    </div>
  );
}

// Actus : statuts éphémères (24 h) visibles par les membres autorisés.
export default function StatusPage({ currentUser, onNavigate }) {
  const me = currentUser?.id;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewed, setViewed] = useState(readViewed);
  const [viewer, setViewer] = useState(null);
  const [composer, setComposer] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('statuses')
      .select('*, author:profiles!author_id(*)')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(100);
    setItems(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const ch = supabase.channel('om-statuses').on('postgres_changes', { event: '*', schema: 'public', table: 'statuses' }, () => load()).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [load]);

  const { mine, recent, seen } = useMemo(() => {
    const by = new Map();
    items.slice().reverse().forEach((s) => {
      const g = by.get(s.author_id) || { id: s.author_id, author: s.author, items: [] };
      g.items.push(s);
      by.set(s.author_id, g);
    });
    const all = Array.from(by.values()).map((g) => ({
      ...g,
      last: g.items[g.items.length - 1].created_at,
      seenCount: g.items.filter((x) => viewed.has(x.id)).length,
    }));
    all.sort((a, b) => new Date(b.last) - new Date(a.last));
    const needle = q.trim().toLowerCase();
    const others = all.filter((g) => g.id !== me && (!needle || fullName(g.author).toLowerCase().includes(needle)));
    return {
      mine: all.find((g) => g.id === me) || null,
      recent: others.filter((g) => g.seenCount < g.items.length),
      seen: others.filter((g) => g.seenCount >= g.items.length),
    };
  }, [items, viewed, q, me]);

  const markViewed = (id) => setViewed((v) => {
    if (v.has(id)) return v;
    const n = new Set(v);
    n.add(id);
    saveViewed(n);
    return n;
  });

  const publish = async (body, file) => {
    const text = (body || '').trim();
    if (!text && !file) return;
    setBusy(true);
    setErr('');
    try {
      let media_url = null;
      let media_type = 'text';
      if (file) {
        media_type = mediaKind(file);
        if (media_type === 'file') throw new Error('Choisis une photo, une vidéo ou un audio.');
        media_url = await uploadMedia(file, 'statuses', me);
      }
      const { error } = await supabase.from('statuses').insert({ body: text, media_url, media_type });
      if (error) throw error;
      setComposer(null);
      await load();
    } catch (e) {
      setErr('Publication impossible : ' + (e.message || e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    await supabase.from('statuses').delete().eq('id', id);
    load();
  };

  const go = (tab, extra) => { setMenu(false); if (onNavigate) onNavigate(tab, extra); };
  const openGroup = (g) => setViewer({ ...g, viewed });

  const row = (g, color) => (
    <button key={g.id} type='button' onClick={() => openGroup(g)} className='w-full flex items-center gap-4 px-1 py-3 text-left'>
      <Ring count={g.items.length} seen={g.seenCount} src={avatarUrl(g.author)} color={color} />
      <span className='min-w-0'>
        <span className='block text-[17px] text-white truncate'>{fullName(g.author)}</span>
        <span className='block text-sm text-slate-400'>{when(g.last)}</span>
      </span>
    </button>
  );

  return (
    <div className='max-w-xl mx-auto text-slate-100 pb-32'>
      <div className='flex items-center justify-between px-1 py-2'>
        <h2 className='text-3xl font-bold text-white'>Actus</h2>
        <div className='relative flex items-center gap-1'>
          <button type='button' onClick={() => { setSearchOpen((v) => !v); setQ(''); }} className='p-2 rounded-full hover:bg-slate-900' title='Rechercher'><Search className='w-6 h-6' /></button>
          <button type='button' onClick={() => setMenu((v) => !v)} className='p-2 rounded-full hover:bg-slate-900' title='Plus'><MoreVertical className='w-6 h-6' /></button>
          {menu && (
            <div className='absolute right-0 top-11 z-30 w-64 rounded-2xl bg-[#111b21] border border-white/10 shadow-2xl py-1'>
              <button type='button' onClick={() => go('settings', 'audience')} className='w-full text-left px-5 py-3.5 text-[15px] hover:bg-white/5'>Confidentialité des statuts</button>
              <button type='button' onClick={() => go('ads')} className='w-full text-left px-5 py-3.5 text-[15px] hover:bg-white/5'>Booster un statut</button>
            </div>
          )}
        </div>
      </div>

      {searchOpen && (
        <div className='px-1 pb-2'>
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder='Rechercher un statut' className='w-full rounded-full bg-[#1f2c34] px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none' />
        </div>
      )}

      <div className='flex items-center justify-between px-1 mt-2'>
        <h3 className='text-2xl font-semibold text-white'>Statut</h3>
        <button type='button' onClick={() => go('settings', 'audience')} className='w-11 h-11 rounded-full bg-[#1f2c34] flex items-center justify-center' title='Confidentialité des statuts'><Lock className='w-5 h-5' /></button>
      </div>

      {mine ? (
        <button type='button' onClick={() => openGroup(mine)} className='w-full flex items-center gap-4 px-1 py-3 text-left'>
          <Ring count={mine.items.length} seen={0} src={avatarUrl(currentUser)} color='#a855f7' />
          <span className='min-w-0'>
            <span className='block text-[17px] text-white'>Mon statut</span>
            <span className='block text-sm text-slate-400'>{hhmm(mine.last)}</span>
          </span>
        </button>
      ) : (
        <button type='button' onClick={() => setComposer({ file: null })} className='w-full flex items-center gap-4 px-1 py-3 text-left'>
          <Ring count={1} seen={1} src={avatarUrl(currentUser)} color='#a855f7' />
          <span className='min-w-0'>
            <span className='block text-[17px] text-white'>Mon statut</span>
            <span className='block text-sm text-slate-400'>Touche pour ajouter un statut</span>
          </span>
        </button>
      )}

      <button type='button' onClick={() => go('ads')} className='w-full my-2 py-3 rounded-full border border-slate-600 text-emerald-400 font-medium flex items-center justify-center gap-2'>
        <Megaphone className='w-5 h-5' />Booster le statut
      </button>

      {loading ? (
        <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div>
      ) : (
        <>
          <h4 className='px-1 pt-4 pb-1 text-sm text-slate-400'>Mises à jour récentes</h4>
          {recent.length === 0 && <div className='px-1 py-4 text-xs text-slate-500'>Aucune nouvelle mise à jour pour le moment.</div>}
          {recent.map((g) => row(g, '#22c55e'))}
          {seen.length > 0 && <h4 className='px-1 pt-4 pb-1 text-sm text-slate-400'>Mises à jour vues</h4>}
          {seen.map((g) => row(g, '#22c55e'))}
        </>
      )}

      <div className='fixed right-4 z-30 flex flex-col items-end gap-3' style={{ bottom: 'calc(env(safe-area-inset-bottom) + 88px)' }}>
        <button type='button' onClick={() => { setErr(''); setComposer({ file: null }); }} className='w-12 h-12 rounded-2xl bg-[#1f2c34] text-white flex items-center justify-center shadow-lg' title='Statut texte'><Pencil className='w-5 h-5' /></button>
        <label className='w-14 h-14 rounded-2xl bg-white text-slate-900 flex items-center justify-center shadow-lg cursor-pointer' title='Photo ou vidéo'>
          <Camera className='w-6 h-6' />
          <input type='file' accept='image/*,video/*,audio/*' className='hidden' onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { setErr(''); setComposer({ file: f }); } }} />
        </label>
      </div>

      {viewer && <Viewer key={viewer.id} group={viewer} me={me} onClose={() => setViewer(null)} onViewed={markViewed} onDelete={remove} />}
      {composer && <Composer file={composer.file} busy={busy} err={err} onClose={() => setComposer(null)} onPublish={(t) => publish(t, composer.file)} />}
    </div>
  );
}
