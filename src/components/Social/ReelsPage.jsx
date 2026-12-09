import { useCallback, useEffect, useRef, useState } from 'react';
import { Bookmark, ChevronLeft, Clapperboard, Download, Forward, Heart, House, Link2, MessageCircle, MessageSquare, MoreHorizontal, Plus, Radio, Search, Send, Settings2, Share2, Smile, Trash2, User, Users, X, Trophy } from 'lucide-react';
import supabase from '../../lib/supabase';
import { attachAuthors } from '../../lib/authors';
import { avatarUrl, fullName, timeAgo } from '../../lib/utils';
import { CATEGORIES, categoryLabel } from '../../lib/categories';
import { FILTERS } from '../../lib/reelFilters';
import Sheet from '../Messaging/Sheet';
import PremiumPanel from './PremiumPanel';
import { LiveAccessPanel, ChallengesPanel } from './OmegiaYouthHub';
import ReelCreator from './ReelCreator';
import ShareSheet from './ShareSheet';
import ReelSound from './ReelSound';
import ReelProfile, { fmt } from './ReelProfile';

const SHARES = [
  ['WhatsApp', '#25d366', (u, t) => 'https://wa.me/?text=' + encodeURIComponent(t + ' ' + u)],
  ['Facebook', '#1877f2', (u) => 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u)],
  ['Telegram', '#229ed9', (u, t) => 'https://t.me/share/url?url=' + encodeURIComponent(u) + '&text=' + encodeURIComponent(t)],
  ['X', '#111827', (u, t) => 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(u)],
  ['SMS', '#0ea5e9', (u, t) => 'sms:?body=' + encodeURIComponent(t + ' ' + u)],
  ['E-mail', '#f59e0b', (u, t) => 'mailto:?subject=' + encodeURIComponent('Vidéo OMEGIA') + '&body=' + encodeURIComponent(t + ' ' + u)],
];
const REACTS = ['🔥', '😂', '😍', '😮', '👏'];
const BAR = 'calc(3.5rem + env(safe-area-inset-bottom))';

function Act({ icon: Icon, label, onClick, on, aria, onColor = 'text-rose-500' }) {
  return (
    <button type='button' onClick={onClick} aria-label={aria || (typeof label === 'string' ? label : undefined)} className='flex flex-col items-center gap-0.5 text-white' style={{ textShadow: '0 1px 4px rgba(0,0,0,.7)' }}>
      <Icon className={'w-7 h-7 drop-shadow ' + (on ? onColor : '')} fill='currentColor' />
      {label !== undefined && label !== null && <span className='text-[11px] font-semibold'>{label}</span>}
    </button>
  );
}

// Reels façon TikTok : flux plein écran, barre du bas, profil créateur et bouton + pour filmer ou ajouter une vidéo.
export default function ReelsPage({ currentUser, friendIds = [], onNavigate }) {
  const me = currentUser?.id;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState('all');
  const [tabMode, setTabMode] = useState('foryou'); // foryou | community | following | friends
  const [view, setView] = useState('feed'); // feed | profile
  const [profileId, setProfileId] = useState(null);
  const [feedIds, setFeedIds] = useState(null); // { ids, startId } : lecture d'une liste précise (profil, recherche)
  const [likes, setLikes] = useState({});
  const [mine, setMine] = useState(new Set());
  const [ccount, setCcount] = useState({});
  const [follows, setFollows] = useState(new Set());
  const [saved, setSaved] = useState(() => { try { return JSON.parse(localStorage.getItem('omegia_reels_saved') || '[]'); } catch (e) { return []; } });
  const [commentsFor, setCommentsFor] = useState(null);
  const [comments, setComments] = useState([]);
  const [cText, setCText] = useState('');
  const [shareFor, setShareFor] = useState(null);
  const [moreFor, setMoreFor] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [parent, setParent] = useState(null);
  const [liveOpen, setLiveOpen] = useState(false);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const [premiumUntil, setPremiumUntil] = useState(null);
  const [tag, setTag] = useState('');
  const [streak, setStreak] = useState(0);
  const [reacts, setReacts] = useState({});
  const [myReact, setMyReact] = useState({});
  const [reactFor, setReactFor] = useState(null);
  const [ads, setAds] = useState([]);
  const [hidden, setHidden] = useState(() => { try { return JSON.parse(localStorage.getItem('omegia_reels_hidden') || '[]'); } catch (e) { return []; } });
  const hideReel = (id) => { const n = [...hidden, id]; setHidden(n); try { localStorage.setItem('omegia_reels_hidden', JSON.stringify(n.slice(-300))); } catch (e) { /* ignore */ } };
  const [toast, setToast] = useState('');
  const [interestsOpen, setInterestsOpen] = useState(false);
  const [interests, setInterests] = useState([]);
  const boxRef = useRef(null);

  const say = (m) => { setToast(m); setTimeout(() => setToast(''), 2500); };

  const load = useCallback(async () => {
    const { data } = await supabase.from('reels').select('*').order('created_at', { ascending: false }).limit(60);
    const rows = await attachAuthors(data || []);
    setItems(rows);
    const ids = rows.map((r) => r.id);
    if (ids.length) {
      const [l, c] = await Promise.all([
        supabase.from('reel_likes').select('reel_id,user_id').in('reel_id', ids),
        supabase.from('reel_comments').select('reel_id').in('reel_id', ids),
      ]);
      const lc = {}; const my = new Set();
      (l.data || []).forEach((x) => { lc[x.reel_id] = (lc[x.reel_id] || 0) + 1; if (x.user_id === me) my.add(x.reel_id); });
      const cc = {};
      (c.data || []).forEach((x) => { cc[x.reel_id] = (cc[x.reel_id] || 0) + 1; });
      setLikes(lc); setMine(my); setCcount(cc);
    }
    setLoading(false);
  }, [me]);

  useEffect(() => {
    load();
    supabase.from('creator_follows').select('creator_id').eq('follower_id', me).then(({ data }) => setFollows(new Set((data || []).map((x) => x.creator_id))));
    supabase.from('user_interests').select('categories').eq('user_id', me).maybeSingle().then(({ data }) => setInterests(data?.categories || []));
    supabase.from('premium_members').select('until').eq('user_id', me).maybeSingle().then(({ data }) => setPremiumUntil(data?.until || null));
    supabase.from('ads').select('*').eq('status', 'active').order('created_at', { ascending: false }).limit(20).then(({ data }) => setAds(data || []));
    supabase.rpc('omegia_touch_streak').then(({ data }) => { const row = Array.isArray(data) ? data[0] : data; if (row) setStreak(row.current_streak || 0); });
  }, [load, me]);

  // Liste affichée selon l'onglet du haut
  let shown;
  if (feedIds) {
    shown = feedIds.ids.map((id) => items.find((r) => r.id === id)).filter(Boolean);
  } else {
    shown = items.filter((r) => (cat === 'all' || r.category === cat) && (!tag || (r.caption || '').toLowerCase().includes('#' + tag)));
    if (tabMode === 'following') shown = shown.filter((r) => follows.has(r.author_id));
    else if (tabMode === 'friends') shown = shown.filter((r) => friendIds.includes(r.author_id));
    else if (tabMode === 'foryou') {
      const score = (r) => (interests.includes(r.category) ? 1e6 : 0) + (likes[r.id] || 0) * 1000 + Date.parse(r.created_at) / 1e9;
      shown = [...shown].sort((a, b) => score(b) - score(a));
    }
  }
  shown = shown.filter((r) => !hidden.includes(r.id));
  const tagCounts = {};
  items.forEach((r) => { (((r.caption || '').match(/#[\p{L}\d_]+/gu)) || []).forEach((t) => { const k = t.slice(1).toLowerCase(); tagCounts[k] = (tagCounts[k] || 0) + 1; }); });
  const trends = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 12);

  useEffect(() => {
    const ids = items.map((r) => r.id);
    if (!ids.length) return;
    supabase.from('item_reactions').select('item_id,emoji,user_id').eq('kind', 'reel').in('item_id', ids).then(({ data }) => {
      const rc = {}; const mr = {};
      (data || []).forEach((x) => { rc[x.item_id] = rc[x.item_id] || {}; rc[x.item_id][x.emoji] = (rc[x.item_id][x.emoji] || 0) + 1; if (x.user_id === me) mr[x.item_id] = x.emoji; });
      setReacts(rc); setMyReact(mr);
    });
  }, [items, me]);

  const toggleReact = async (r, e) => {
    const prev = myReact[r.id];
    setReactFor(null);
    setReacts((all) => {
      const cur = { ...(all[r.id] || {}) };
      if (prev) cur[prev] = Math.max(0, (cur[prev] || 1) - 1);
      if (prev !== e) cur[e] = (cur[e] || 0) + 1;
      return { ...all, [r.id]: cur };
    });
    if (prev === e) {
      setMyReact((m) => { const n = { ...m }; delete n[r.id]; return n; });
      await supabase.from('item_reactions').delete().eq('kind', 'reel').eq('item_id', r.id).eq('user_id', me);
    } else {
      setMyReact((m) => ({ ...m, [r.id]: e }));
      await supabase.from('item_reactions').upsert({ kind: 'reel', item_id: r.id, user_id: me, emoji: e }, { onConflict: 'kind,item_id,user_id' });
    }
  };

  const isPremium = !!premiumUntil && new Date(premiumUntil) > new Date();
  const feed = [];
  shown.forEach((r, i) => {
    feed.push(r);
    if (!feedIds && !isPremium && ads.length && (i + 1) % 4 === 0) feed.push({ __ad: ads[Math.floor(i / 4) % ads.length], key: 'ad' + i });
  });

  // Lecture automatique de la vidéo visible
  const feedKey = [view, tabMode, cat, tag, shown.length, feedIds ? feedIds.startId : ''].join('|');
  useEffect(() => {
    const box = boxRef.current;
    if (!box || view !== 'feed') return undefined;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const v = e.target.querySelector('video');
        if (!v) return;
        if (e.isIntersecting && e.intersectionRatio > 0.6) {
          v.play().catch(() => {});
          const id = e.target.dataset.id;
          if (!v.dataset.counted) { v.dataset.counted = '1'; supabase.rpc('omegia_reel_view', { p_reel: id }); }
        } else v.pause();
      });
    }, { root: box, threshold: [0, 0.6, 1] });
    box.querySelectorAll('[data-id]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [feedKey]);

  // Ouverture d'une vidéo précise (depuis un profil ou la recherche)
  useEffect(() => {
    if (view !== 'feed' || !feedIds) return;
    const t = setTimeout(() => {
      const el = boxRef.current && boxRef.current.querySelector('[data-id="' + feedIds.startId + '"]');
      if (el) el.scrollIntoView();
    }, 50);
    return () => clearTimeout(t);
  }, [feedIds, view, loading]);

  const toggleLike = async (r) => {
    const on = mine.has(r.id);
    const m = new Set(mine);
    if (on) m.delete(r.id); else m.add(r.id);
    setMine(m);
    setLikes((l) => ({ ...l, [r.id]: Math.max(0, (l[r.id] || 0) + (on ? -1 : 1)) }));
    if (on) await supabase.from('reel_likes').delete().eq('reel_id', r.id).eq('user_id', me);
    else await supabase.from('reel_likes').insert({ reel_id: r.id });
  };

  const toggleFollow = async (authorId) => {
    const on = follows.has(authorId);
    const f = new Set(follows);
    if (on) f.delete(authorId); else f.add(authorId);
    setFollows(f);
    if (on) await supabase.from('creator_follows').delete().eq('follower_id', me).eq('creator_id', authorId);
    else await supabase.from('creator_follows').insert({ creator_id: authorId });
  };

  const openComments = async (r) => {
    setCommentsFor(r);
    const { data } = await supabase.from('reel_comments').select('*').eq('reel_id', r.id).order('created_at', { ascending: true }).limit(200);
    setComments(await attachAuthors(data || []));
  };

  const sendComment = async () => {
    const body = cText.trim();
    if (!body || !commentsFor) return;
    setCText('');
    const { error } = await supabase.from('reel_comments').insert({ reel_id: commentsFor.id, body });
    if (error) { say('Commentaire impossible'); return; }
    setCcount((c) => ({ ...c, [commentsFor.id]: (c[commentsFor.id] || 0) + 1 }));
    openComments(commentsFor);
  };

  const delComment = async (id) => {
    await supabase.from('reel_comments').delete().eq('id', id);
    setComments((l) => l.filter((c) => c.id !== id));
    if (commentsFor) setCcount((c) => ({ ...c, [commentsFor.id]: Math.max(0, (c[commentsFor.id] || 1) - 1) }));
  };

  const shareText = (r) => (r.caption ? r.caption.slice(0, 80) : 'Regarde cette vidéo sur OMEGIA');
  const openLink = (url) => { window.open(url, '_blank'); };

  const copyLink = async (r) => {
    try { await navigator.clipboard.writeText(r.video_url); say('Lien copié ✅'); } catch (e) { say('Copie impossible'); }
  };

  const nativeShare = async (r) => {
    if (navigator.share) {
      try { await navigator.share({ title: 'OMEGIA', text: shareText(r), url: r.video_url }); } catch (e) { /* annulé */ }
    } else {
      copyLink(r);
    }
  };

  const saveToPhone = async (r) => {
    say('Téléchargement…');
    try {
      const res = await fetch(r.video_url);
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'OMEGIA-' + r.id.slice(0, 8) + '.mp4';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      say('Vidéo enregistrée sur le téléphone ✅');
    } catch (e) {
      window.open(r.video_url, '_blank');
    }
  };

  const toggleSave = (r) => {
    const next = saved.includes(r.id) ? saved.filter((x) => x !== r.id) : [...saved, r.id];
    setSaved(next);
    try { localStorage.setItem('omegia_reels_saved', JSON.stringify(next)); } catch (e) { /* ignore */ }
    say(next.includes(r.id) ? 'Ajouté aux favoris' : 'Retiré des favoris');
  };

  const remove = async (id) => {
    if (!window.confirm('Supprimer ce reel ?')) return;
    await supabase.from('reels').delete().eq('id', id);
    load();
  };

  const toggleInterest = async (k) => {
    const next = interests.includes(k) ? interests.filter((x) => x !== k) : [...interests, k];
    setInterests(next);
    await supabase.from('user_interests').upsert({ user_id: me, categories: next }, { onConflict: 'user_id' });
  };

  const scrollTop = () => { if (boxRef.current) boxRef.current.scrollTo(0, 0); };
  const goMode = (k) => { setTabMode(k); setFeedIds(null); setView('feed'); setTimeout(scrollTop, 0); };
  const openCreator = (id) => { setProfileId(id); setView('profile'); };
  const openList = (ids, startId) => { setFeedIds({ ids, startId }); setView('feed'); setSearchOpen(false); };
  const goBack = () => {
    if (feedIds) { setFeedIds(null); if (profileId) setView('profile'); return; }
    if (view === 'profile') { setView('feed'); return; }
    if (onNavigate) onNavigate('feed');
  };
  const startCreate = (p = null) => { setParent(p); setCreateOpen(true); };

  const qq = q.trim().toLowerCase().replace(/^[@#]/, '');
  const found = qq ? items.filter((r) => ((r.caption || '') + ' ' + (r.author?.username || '') + ' ' + fullName(r.author)).toLowerCase().includes(qq)).slice(0, 30) : [];

  const tabBtn = (k, label) => (
    <button key={k} type='button' onClick={() => goMode(k)} className={'relative pb-1 text-[15px] font-bold whitespace-nowrap ' + (tabMode === k && !feedIds ? 'text-white' : 'text-white/60')} style={{ textShadow: '0 1px 4px rgba(0,0,0,.6)' }}>
      {label}
      {tabMode === k && !feedIds && <span className='absolute left-1/2 -translate-x-1/2 bottom-0 w-6 h-0.5 rounded-full bg-white' />}
    </button>
  );

  const barBtn = (label, Icon, active, onClick) => (
    <button type='button' onClick={onClick} className={'flex flex-col items-center gap-0.5 w-16 ' + (active ? 'text-white' : 'text-white/60')}>
      <Icon className='w-6 h-6' fill={active ? 'currentColor' : 'none'} />
      <span className={'text-[10px] ' + (active ? 'font-bold' : '')}>{label}</span>
    </button>
  );

  const emptyText = feedIds ? 'Vidéo introuvable.' : tabMode === 'following' ? 'Abonne-toi à des créateurs pour voir leurs vidéos ici.' : tabMode === 'friends' ? 'Tes amis n’ont pas encore publié de vidéo.' : 'Aucune vidéo pour le moment. Touche + pour publier la première !';

  return (
    <div className='om-dark fixed inset-0 z-[80] bg-black text-white'>
      {/* Flux */}
      <div className={'absolute inset-x-0 top-0 ' + (view === 'profile' ? 'hidden' : '')} style={{ bottom: BAR }}>
        <div className='absolute top-0 inset-x-0 z-20 px-3 pb-8 bg-gradient-to-b from-black/70 to-transparent' style={{ paddingTop: 'calc(env(safe-area-inset-top) + 8px)' }}>
          <div className='relative flex items-center justify-center gap-4 h-9'>
            <button type='button' onClick={goBack} aria-label='Retour' className='absolute left-0 p-1'><ChevronLeft className='w-7 h-7 drop-shadow' /></button>
            {tabBtn('community', 'Communauté')}
            {tabBtn('following', 'Suivis')}
            {tabBtn('foryou', 'Pour toi')}
            <div className='absolute right-0 flex items-center gap-2'>
              <button type='button' onClick={() => setChallengeOpen(true)} aria-label='OMEGIA Challenges' className='p-1'><Trophy className='w-6 h-6 drop-shadow text-amber-300' /></button>
              <button type='button' onClick={() => setLiveOpen(true)} aria-label='Premium et live' className='p-1'><Radio className='w-6 h-6 drop-shadow' /></button>
              <button type='button' onClick={() => setSearchOpen(true)} aria-label='Rechercher' className='p-1'><Search className='w-6 h-6 drop-shadow' /></button>
            </div>
          </div>
          {(tag || cat !== 'all') && !feedIds && (
            <div className='mt-2 flex justify-center gap-2'>
              {tag && <button type='button' onClick={() => setTag('')} className='px-3 py-1 rounded-full text-xs font-bold bg-cyan-500 text-black'>#{tag} ✕</button>}
              {cat !== 'all' && <button type='button' onClick={() => setCat('all')} className='px-3 py-1 rounded-full text-xs font-bold bg-white text-black'>{categoryLabel(cat)} ✕</button>}
            </div>
          )}
        </div>

        <div ref={boxRef} className='h-full overflow-y-scroll snap-y snap-mandatory' style={{ scrollbarWidth: 'none' }}>
          {loading ? (
            <div className='h-full flex items-center justify-center text-xs text-slate-400'>Chargement…</div>
          ) : shown.length === 0 ? (
            <div className='h-full flex flex-col items-center justify-center text-center px-8 text-sm text-slate-400'>{emptyText}</div>
          ) : feed.map((r) => r.__ad ? (
            <div key={r.key} className='relative h-full w-full snap-start snap-always bg-slate-950 flex flex-col items-center justify-center px-6 text-center'>
              <span className='absolute top-24 left-4 px-2 py-0.5 rounded bg-white/15 text-[10px] font-bold'>Publicité</span>
              {r.__ad.image_url && <img src={r.__ad.image_url} alt='' className='max-h-[50%] max-w-full rounded-2xl object-contain' />}
              <h3 className='mt-4 text-xl font-extrabold break-words'>{r.__ad.title}</h3>
              {r.__ad.body && <p className='mt-2 text-sm text-slate-300 break-words'>{r.__ad.body}</p>}
              {r.__ad.link_url && <a href={r.__ad.link_url} target='_blank' rel='noreferrer' className='mt-4 px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 font-bold text-sm'>En savoir plus</a>}
              <div className='absolute bottom-6 text-[11px] text-white/50'>Glisse pour continuer · Premium = sans pubs</div>
            </div>
          ) : (
            <div key={r.id} data-id={r.id} className='relative h-full w-full snap-start snap-always bg-black flex items-center justify-center'>
              <video
                src={r.video_url}
                loop
                playsInline
                preload='metadata'
                onClick={(e) => (e.currentTarget.paused ? e.currentTarget.play() : e.currentTarget.pause())}
                onTimeUpdate={(e) => { const v = e.currentTarget; const bar = v.parentNode.querySelector('.om-prog'); if (bar && v.duration) bar.style.width = (v.currentTime / v.duration) * 100 + '%'; }}
                className='h-full w-full object-contain'
                style={{ filter: FILTERS[r.filter] || 'none' }}
              />
              {r.music_url && <ReelSound url={r.music_url} title={r.music_title} />}
              {r.overlay_text && <div className={'absolute inset-x-6 top-1/3 text-center text-2xl font-extrabold break-words pointer-events-none ' + (r.overlay_style?.animation === 'pulse' ? 'animate-pulse' : r.overlay_style?.animation === 'bounce' ? 'animate-bounce' : '')} style={{ color: r.overlay_style?.color || '#ffffff', fontFamily: r.overlay_style?.fontFamily || 'sans-serif', textShadow: '0 2px 8px rgba(0,0,0,.8)' }}>{r.overlay_text}</div>}

              <div className='absolute right-2 bottom-6 flex flex-col items-center gap-4'>
                <div className='relative mb-3'>
                  <button type='button' onClick={() => openCreator(r.author_id)} aria-label='Voir le profil'>
                    <img src={avatarUrl(r.author)} alt='' className='w-12 h-12 rounded-full object-cover ring-2 ring-white' />
                  </button>
                  {r.author_id !== me && !follows.has(r.author_id) && (
                    <button type='button' onClick={() => toggleFollow(r.author_id)} className='absolute -bottom-2 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-rose-600 flex items-center justify-center' aria-label='S’abonner'><Plus className='w-4 h-4' strokeWidth={3} /></button>
                  )}
                </div>
                <Act icon={Heart} label={fmt(likes[r.id] || 0)} aria='J’aime' on={mine.has(r.id)} onClick={() => toggleLike(r)} />
                <Act icon={MessageCircle} label={fmt(ccount[r.id] || 0)} aria='Commentaires' onClick={() => openComments(r)} />
                <Act icon={Bookmark} label='Favori' on={saved.includes(r.id)} onColor='text-amber-400' onClick={() => toggleSave(r)} />
                <Act icon={Forward} label='Partager' onClick={() => setShareFor(r)} />
                
              </div>

              <div className='absolute left-3 right-20 bottom-4 pt-10 bg-gradient-to-t from-black/70 to-transparent' style={{ textShadow: '0 1px 4px rgba(0,0,0,.7)' }}>
                <button type='button' onClick={() => openCreator(r.author_id)} className='font-bold text-lg'>{r.author?.username ? '@' + r.author.username : fullName(r.author)}</button>
                {r.parent_reel_id && <div className='text-[11px] text-white/80'>🎬 Duo avec @{items.find((x) => x.id === r.parent_reel_id)?.author?.username || 'un créateur'}</div>}
                {r.caption && <p className='text-base mt-0.5 break-words line-clamp-3'>{r.caption.split(/(#[\p{L}\d_]+)/gu).map((part, i) => part.startsWith('#') ? <button key={i} type='button' onClick={() => { setTag(part.slice(1).toLowerCase()); setCat('all'); setFeedIds(null); goMode('community'); }} className='font-bold'>{part}</button> : <span key={i}>{part}</span>)}</p>}
                {reacts[r.id] && Object.entries(reacts[r.id]).filter(([, n]) => n > 0).length > 0 && <div className='mt-1 text-xs'>{Object.entries(reacts[r.id]).filter(([, n]) => n > 0).map(([e, n]) => e + ' ' + n).join('  ')}</div>}
                <div className='text-[11px] text-white/70 mt-1'>{r.category ? categoryLabel(r.category) + ' · ' : ''}{fmt(r.views || 0)} vues · {timeAgo(r.created_at)}</div>
              </div>
              <div className='absolute bottom-0 inset-x-0 h-0.5 bg-white/25'><div className='om-prog h-full bg-white' style={{ width: 0 }} /></div>
            </div>
          ))}
        </div>
        {toast && <div className='absolute top-24 inset-x-0 z-30 flex justify-center'><span className='px-4 py-2 rounded-full bg-white text-black text-xs font-semibold shadow'>{toast}</span></div>}
      </div>

      {/* Profil créateur */}
      {view === 'profile' && profileId && (
        <div className='absolute inset-x-0 top-0 overflow-y-auto bg-black' style={{ bottom: BAR }}>
          <ReelProfile
            userId={profileId}
            me={me}
            items={items}
            likes={likes}
            follows={follows}
            saved={saved}
            onBack={() => setView('feed')}
            onOpenReel={openList}
            onToggleFollow={toggleFollow}
            onEdit={() => onNavigate && onNavigate('profile')}
            onCreate={() => startCreate()}
          />
        </div>
      )}

      {/* Barre du bas */}
      <div className='absolute bottom-0 inset-x-0 z-30 bg-black border-t border-white/10 flex items-center justify-around' style={{ height: BAR, paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {barBtn('Accueil', House, view === 'feed' && tabMode !== 'friends', () => goMode(tabMode === 'friends' ? 'foryou' : tabMode))}
        {barBtn('Amis', Users, view === 'feed' && tabMode === 'friends', () => goMode('friends'))}
        <button type='button' onClick={() => startCreate()} aria-label='Créer une vidéo' className='relative w-12 h-8'>
          <span className='absolute inset-y-0 -left-1 right-1 rounded-lg bg-cyan-400' />
          <span className='absolute inset-y-0 left-1 -right-1 rounded-lg bg-pink-500' />
          <span className='absolute inset-0 rounded-lg bg-white flex items-center justify-center text-black'><Plus className='w-5 h-5' strokeWidth={3} /></span>
        </button>
        {barBtn('Messages', MessageSquare, false, () => onNavigate && onNavigate('chat'))}
        {barBtn('Profil', User, view === 'profile', () => { setFeedIds(null); openCreator(me); })}
      </div>

      {createOpen && (
        <ReelCreator
          me={me}
          parent={parent}
          onLive={() => { setCreateOpen(false); setParent(null); setLiveOpen(true); }}
          onClose={() => { setCreateOpen(false); setParent(null); }}
          onPublished={async (kind) => { setCreateOpen(false); setParent(null); if (kind === 'status') { say('Statut publié ✅'); return; } await load(); setCat('all'); setTag(''); goMode('community'); say('Vidéo publiée ✅'); }}
        />
      )}

      {commentsFor && (
        <Sheet title={'Commentaires (' + (ccount[commentsFor.id] || 0) + ')'} onClose={() => setCommentsFor(null)}>
          <div className='space-y-3 max-h-[45vh] overflow-y-auto'>
            {comments.length === 0 && <div className='text-xs text-slate-500 text-center py-4'>Aucun commentaire. Sois le premier !</div>}
            {comments.map((c) => (
              <div key={c.id} className='flex gap-2'>
                <img src={avatarUrl(c.author)} alt='' className='w-8 h-8 rounded-full object-cover' />
                <div className='flex-1 min-w-0'>
                  <div className='text-xs text-slate-400'>{fullName(c.author)} · {timeAgo(c.created_at)}</div>
                  <div className='text-sm break-words'>{c.body}</div>
                </div>
                {c.author_id === me && <button type='button' onClick={() => delComment(c.id)} className='p-1 text-slate-500'><X className='w-4 h-4' /></button>}
              </div>
            ))}
          </div>
          <div className='mt-3 flex gap-2'>
            <input value={cText} onChange={(e) => setCText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') sendComment(); }} maxLength={500} placeholder='Ajouter un commentaire…' className='flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none' />
            <button type='button' onClick={sendComment} className='px-3 rounded-xl bg-purple-600'><Send className='w-4 h-4' /></button>
          </div>
        </Sheet>
      )}

      {shareFor && (
        <ShareSheet
          reel={shareFor}
          me={me}
          friendIds={friendIds}
          say={say}
          onClose={() => setShareFor(null)}
          onCopy={() => copyLink(shareFor)}
          onNative={() => nativeShare(shareFor)}
          onDuo={() => { const r = shareFor; setShareFor(null); startCreate(r); }}
          onDownload={() => { saveToPhone(shareFor); setShareFor(null); }}
          onReact={() => { setReactFor(shareFor); setShareFor(null); }}
          onDelete={() => { const id = shareFor.id; setShareFor(null); remove(id); }}
          onHide={() => { hideReel(shareFor.id); setShareFor(null); say('Nous t’en proposerons moins comme celle-ci'); }}
        />
      )}

      {false && shareFor && (
        <Sheet title='Partager' onClose={() => setShareFor(null)}>
          <div className='grid grid-cols-3 gap-3'>
            {SHARES.map(([name, color, fn]) => (
              <button key={name} type='button' onClick={() => { openLink(fn(shareFor.video_url, shareText(shareFor))); setShareFor(null); }} className='flex flex-col items-center gap-1.5 py-3 rounded-xl bg-slate-800/60'>
                <span className='w-11 h-11 rounded-full flex items-center justify-center text-white font-extrabold' style={{ background: color }}>{name[0]}</span>
                <span className='text-xs'>{name}</span>
              </button>
            ))}
            <button type='button' onClick={() => { copyLink(shareFor); setShareFor(null); }} className='flex flex-col items-center gap-1.5 py-3 rounded-xl bg-slate-800/60'><span className='w-11 h-11 rounded-full bg-slate-600 flex items-center justify-center'><Link2 className='w-5 h-5' /></span><span className='text-xs'>Copier le lien</span></button>
            <button type='button' onClick={() => { nativeShare(shareFor); setShareFor(null); }} className='flex flex-col items-center gap-1.5 py-3 rounded-xl bg-slate-800/60'><span className='w-11 h-11 rounded-full bg-slate-600 flex items-center justify-center'>⋯</span><span className='text-xs'>Autres applis</span></button>
          </div>
        </Sheet>
      )}

      {moreFor && (
        <Sheet title='Options' onClose={() => setMoreFor(null)}>
          {[
            [Smile, 'Réagir', () => { setReactFor(moreFor); setMoreFor(null); }],
            [Clapperboard, 'Duo', () => { const r = moreFor; setMoreFor(null); startCreate(r); }],
            [Download, 'Enregistrer sur le téléphone', () => { saveToPhone(moreFor); setMoreFor(null); }],
            moreFor.author_id === me && [Trash2, 'Supprimer', () => { const id = moreFor.id; setMoreFor(null); remove(id); }, true],
          ].filter(Boolean).map(([Icon, label, fn, danger]) => (
            <button key={label} type='button' onClick={fn} className={'w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-800 text-sm text-left ' + (danger ? 'text-red-400' : '')}><Icon className='w-5 h-5' />{label}</button>
          ))}
        </Sheet>
      )}

      {searchOpen && (
        <Sheet title='Rechercher' onClose={() => setSearchOpen(false)}>
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} maxLength={60} placeholder='Vidéo, #hashtag ou @créateur' className='w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500' />
          {qq ? (
            <div className='mt-3 max-h-[50vh] overflow-y-auto'>
              {found.length === 0 && <div className='text-xs text-slate-400 text-center py-4'>Aucun résultat.</div>}
              {found.map((r) => (
                <button key={r.id} type='button' onClick={() => openList(found.map((x) => x.id), r.id)} className='w-full flex items-center gap-3 py-2 text-left'>
                  <img src={avatarUrl(r.author)} alt='' className='w-10 h-10 rounded-full object-cover' />
                  <span className='min-w-0'><span className='block text-sm font-semibold truncate'>{r.author?.username ? '@' + r.author.username : fullName(r.author)}</span><span className='block text-xs text-slate-400 truncate'>{r.caption || 'Vidéo'}</span></span>
                </button>
              ))}
            </div>
          ) : (
            <div className='mt-3 space-y-3'>
              <div className='flex flex-wrap gap-2'>
                {[['all', 'Tout'], ...CATEGORIES].map(([k, l]) => <button key={k} type='button' onClick={() => { setCat(k); setFeedIds(null); setSearchOpen(false); goMode('community'); }} className={'px-3 py-1.5 rounded-full text-xs font-semibold ' + (cat === k ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-300')}>{l}</button>)}
              </div>
              <div>
                <div className='text-xs font-bold text-slate-400 mb-1'>🔥 Tendances</div>
                {trends.length === 0 ? <div className='text-xs text-slate-500'>Pas encore de hashtag. Ajoute #tonsujet dans la légende de ta vidéo !</div> : trends.map(([k, n], i) => (
                  <button key={k} type='button' onClick={() => { setTag(k); setCat('all'); setFeedIds(null); setSearchOpen(false); goMode('community'); }} className='w-full flex items-center justify-between py-2 border-b border-slate-800 text-left'>
                    <span className='text-sm'><span className='text-slate-500 mr-2'>{i + 1}</span><b>#{k}</b></span>
                    <span className='text-xs text-slate-400'>{n} vidéo{n > 1 ? 's' : ''}</span>
                  </button>
                ))}
              </div>
              <button type='button' onClick={() => { setSearchOpen(false); setInterestsOpen(true); }} className='w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-800 text-sm font-semibold'><Settings2 className='w-4 h-4' />Mes centres d’intérêt{streak > 0 ? ' · 🔥 ' + streak + ' j' : ''}</button>
            </div>
          )}
        </Sheet>
      )}

      {liveOpen && (
        <Sheet title='OMEGIA Live — Pass d’accès' onClose={() => setLiveOpen(false)}>
          <LiveAccessPanel me={me} isAdmin={!!currentUser?.is_admin} />
          <div className='my-4 border-t border-slate-800 pt-4'><div className='mb-2 text-sm font-semibold'>Abonnement OMEGIA Premium</div><PremiumPanel me={me} premiumUntil={premiumUntil} isAdmin={!!currentUser?.is_admin} onChange={() => supabase.from('premium_members').select('until').eq('user_id', me).maybeSingle().then(({ data }) => setPremiumUntil(data?.until || null))} /></div>
        </Sheet>
      )}
      {challengeOpen && <Sheet title='OMEGIA Challenges' onClose={() => setChallengeOpen(false)}><ChallengesPanel me={me} isAdmin={!!currentUser?.is_admin} /></Sheet>}

      {reactFor && (
        <Sheet title='Réagir' onClose={() => setReactFor(null)}>
          <div className='flex justify-around py-2'>
            {REACTS.map((e) => <button key={e} type='button' onClick={() => toggleReact(reactFor, e)} className={'text-3xl p-2 rounded-full ' + (myReact[reactFor.id] === e ? 'bg-purple-600/40' : '')}>{e}</button>)}
          </div>
        </Sheet>
      )}

      {interestsOpen && (
        <Sheet title='Mes médias préférés' onClose={() => setInterestsOpen(false)}>
          <p className='text-xs text-slate-400 mb-2'>Choisis les thèmes qui t’intéressent : leurs vidéos apparaissent en premier dans « Pour toi ».</p>
          <div className='flex flex-wrap gap-2'>
            {CATEGORIES.map(([k, l]) => (
              <button key={k} type='button' onClick={() => toggleInterest(k)} className={'px-3 py-1.5 rounded-full text-xs font-semibold ' + (interests.includes(k) ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-300')}>{l}</button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
}
