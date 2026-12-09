import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bot, Camera, Phone, Video, Clock, Copy, CornerUpLeft, Forward, Mic, MoreVertical, Paperclip, Pencil, Plus, Search, Send, Smile, Trash2, Users, X } from 'lucide-react';
import ChatMenu from './ChatMenu';
import MediaSheet from './MediaSheet';
import supabase from '../../lib/supabase';
import { avatarUrl, fullName, mediaKind, timeAgo, uploadMedia } from '../../lib/utils';
import { getOrCreateConversation } from '../../lib/chat';
import AutoReplyModal from './AutoReplyModal';
import MessageBubble, { previewText } from './MessageBubble';
import StickerPicker from './StickerPicker';
import AttachMenu from './AttachMenu';
import PollComposer from './PollComposer';
import FriendPicker from './FriendPicker';
import Sheet from './Sheet';
import ThemeSheet from './ThemeSheet';
import { chatFont, loadTheme, saveTheme, wallpaperStyle } from '../../lib/chatTheme';
import { useVisualViewport } from '../../lib/viewport';

const SEL = '*, reactions:message_reactions(user_id,emoji), votes:poll_votes(user_id,option_index), reply:messages!reply_to(id,body,attachment_type,sender_id)';
const QUICK = ['👍', '❤️', '😂', '😮', '😢', '🙏'];
const EPH = [[null, 'Désactivés'], [86400, '24 heures'], [604800, '7 jours'], [7776000, '90 jours']];
const SUGGESTIONS = ['Ok 👍', 'Merci !', 'J’arrive', 'Je t’appelle plus tard', 'Avec plaisir 😊', 'Bonne soirée 🌙'];
const readLS = (k) => {
  try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; }
};
const writeLS = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ }
};
const clock = (ms) => {
  const s = Math.floor(ms / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
const dayLabel = (iso) => {
  const d = new Date(iso);
  if (d.toDateString() === new Date().toDateString()) return 'Aujourd’hui';
  if (d.toDateString() === new Date(Date.now() - 864e5).toDateString()) return 'Hier';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

export default function ChatApp({ currentUser, openConversationId, onOpened, friendIds = [], online = [] }) {
  const me = currentUser?.id;
  const [convs, setConvs] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [members, setMembers] = useState([]);
  const [hidden, setHidden] = useState(new Set());
  const [contacts, setContacts] = useState({});
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [info, setInfo] = useState('');
  const [autoOpen, setAutoOpen] = useState(false);
  const [autoOn, setAutoOn] = useState(false);
  const [peerAuto, setPeerAuto] = useState(false);
  const [rec, setRec] = useState(null);
  const [recTime, setRecTime] = useState(0);
  const [recErr, setRecErr] = useState('');
  const [recBusy, setRecBusy] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [editing, setEditing] = useState(null);
  const [sheetMsg, setSheetMsg] = useState(null);
  const [forwardMsg, setForwardMsg] = useState(null);
  const [showStickers, setShowStickers] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const [pollOpen, setPollOpen] = useState(false);
  const [picker, setPicker] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ephOpen, setEphOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [tab, setTab] = useState('media');
  const [phone, setPhone] = useState(null);
  const [myIn, setMyIn] = useState('');
  const [searchIn, setSearchIn] = useState('');
  const [foundList, setFoundList] = useState(null);
  const [typers, setTypers] = useState({});
  const [dropOpen, setDropOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [chatQ, setChatQ] = useState('');
  const [contactOpen, setContactOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [showSug, setShowSug] = useState(false);
  const [lists, setLists] = useState(() => readLS('om-chat-list'));
  const [muted, setMuted] = useState(() => readLS('om-chat-muted'));
  const [theme, setTheme] = useState(loadTheme);
  const [themeOpen, setThemeOpen] = useState(false);
  const vp = useVisualViewport();
  const activeRef = useRef(null);
  const bottomRef = useRef(null);
  const taRef = useRef(null);
  const typingCh = useRef(null);
  const lastTyping = useRef(0);
  const lastMarked = useRef(null);
  const active = convs.find((c) => c.id === activeId);
  const isGroup = !!active?.is_group;
  const peer = !isGroup ? active?.peer : null;

  // Quand on ouvre une discussion, on affiche l'onglet auquel elle appartient.
  useEffect(() => { if (active && active.channel !== tab) setTab(active.channel); }, [activeId]);

  useEffect(() => {
    if (!me) return;
    supabase.from('user_phones').select('phone,verified').eq('user_id', me).maybeSingle().then(({ data }) => setPhone(data || null));
  }, [me]);

  const savePhone = async () => {
    const { error } = await supabase.rpc('omegia_set_my_phone', { p: myIn });
    if (error) { setInfo('Numéro refusé (indicatif + 8 à 15 chiffres) : ' + error.message); return; }
    setPhone({ phone: myIn.replace(/\D/g, ''), verified: false });
    setMyIn('');
  };

  const findPhone = async () => {
    const { data, error } = await supabase.rpc('omegia_find_by_phone', { p: searchIn });
    if (error) { setInfo('Recherche impossible : ' + error.message); return; }
    setFoundList(data || []);
  };

  const loadConvs = useCallback(async () => {
    if (!me) return;
    const { data: mem } = await supabase.from('conversation_members').select('conversation_id, last_read_at, conversations(is_group,title,ephemeral_seconds,created_by,channel)').eq('user_id', me);
    const ids = (mem || []).map((r) => r.conversation_id);
    if (!ids.length) { setConvs([]); return; }
    const [{ data: others }, { data: msgs }] = await Promise.all([
      supabase.from('conversation_members').select('conversation_id, profile:profiles!user_id(*)').in('conversation_id', ids).neq('user_id', me),
      supabase.from('messages').select('conversation_id, body, attachment_type, created_at, sender_id').in('conversation_id', ids).order('created_at', { ascending: false }).limit(300),
    ]);
    const list = (mem || []).map((r) => {
      const id = r.conversation_id;
      const c = r.conversations || {};
      const peerP = (others || []).find((o) => o.conversation_id === id)?.profile || null;
      const mine = (msgs || []).filter((m) => m.conversation_id === id);
      const unread = mine.filter((m) => m.sender_id !== me && (!r.last_read_at || new Date(m.created_at) > new Date(r.last_read_at))).length;
      return { id, peer: peerP, last: mine[0] || null, is_group: !!c.is_group, title: c.title, channel: c.channel || 'media', eph: c.ephemeral_seconds, created_by: c.created_by, unread };
    });
    list.sort((a, b) => new Date(b.last?.created_at || 0) - new Date(a.last?.created_at || 0));
    setConvs(list);
  }, [me]);

  const loadMembers = useCallback(async (id) => {
    const { data } = await supabase.from('conversation_members').select('user_id, last_read_at, profile:profiles!user_id(*)').eq('conversation_id', id);
    if (activeRef.current === id) setMembers(data || []);
  }, []);

  const loadMessages = useCallback(async (id) => {
    if (!id) return;
    let { data, error } = await supabase.from('messages').select(SEL).eq('conversation_id', id).order('created_at', { ascending: false }).limit(300);
    if (error) ({ data } = await supabase.from('messages').select('*').eq('conversation_id', id).order('created_at', { ascending: false }).limit(300));
    const list = (data || []).slice().reverse();
    if (activeRef.current !== id) return;
    setMessages(list);
    const need = list.filter((m) => m.attachment_type === 'contact' && m.body).map((m) => m.body);
    if (need.length) {
      const { data: ps } = await supabase.from('profiles').select('*').in('id', Array.from(new Set(need)).slice(0, 30));
      setContacts((c) => { const n = { ...c }; (ps || []).forEach((p) => { n[p.id] = p; }); return n; });
    }
  }, []);

  useEffect(() => { loadConvs(); }, [loadConvs]);

  useEffect(() => {
    if (!openConversationId) return;
    setActiveId(openConversationId);
    loadConvs();
    onOpened && onOpened();
  }, [openConversationId]);

  useEffect(() => {
    activeRef.current = activeId;
    setMessages([]);
    setMembers([]);
    setPeerAuto(false);
    setReplyTo(null);
    setEditing(null);
    setShowStickers(false);
    setShowAttach(false);
    setBlocked(false);
    setTypers({});
    lastMarked.current = null;
    setSearchOpen(false);
    setChatQ('');
    setShowSug(false);
    if (!activeId) return undefined;
    loadMessages(activeId);
    loadMembers(activeId);
    supabase.from('message_hidden').select('message_id').eq('user_id', me).then(({ data }) => setHidden(new Set((data || []).map((r) => r.message_id))));
    const ch = supabase.channel('om-typing-' + activeId)
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (!payload || payload.uid === me) return;
        setTypers((t) => ({ ...t, [payload.uid]: { name: payload.name, at: Date.now() } }));
      })
      .subscribe();
    typingCh.current = ch;
    const iv = setInterval(() => setTypers((t) => {
      const n = {};
      let changed = false;
      Object.keys(t).forEach((k) => { if (Date.now() - t[k].at < 3500) n[k] = t[k]; else changed = true; });
      return changed ? n : t;
    }), 1000);
    const mch = supabase.channel('om-members-' + activeId)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'conversation_members', filter: 'conversation_id=eq.' + activeId }, () => loadMembers(activeId))
      .subscribe();
    return () => { clearInterval(iv); supabase.removeChannel(ch); supabase.removeChannel(mch); typingCh.current = null; };
  }, [activeId]);

  // Contact privé : réponse auto de l'autre + statut de blocage.
  useEffect(() => {
    if (!activeId || !peer?.id) return;
    supabase.rpc('auto_reply_active', { peer: peer.id }).then(({ data: on }) => { if (activeRef.current === activeId) setPeerAuto(!!on); });
    supabase.from('user_blocks').select('blocked_id').eq('blocker_id', me).eq('blocked_id', peer.id).maybeSingle().then(({ data }) => setBlocked(!!data));
  }, [activeId, peer?.id]);

  useEffect(() => {
    if (!me) return undefined;
    supabase.from('auto_reply_settings').select('enabled').eq('user_id', me).maybeSingle().then(({ data }) => setAutoOn(!!data?.enabled));
    const reload = () => { loadConvs(); if (activeRef.current) loadMessages(activeRef.current); };
    const ch = supabase
      .channel('om-chat-' + me)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, reload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'message_reactions' }, () => activeRef.current && loadMessages(activeRef.current))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'poll_votes' }, () => activeRef.current && loadMessages(activeRef.current))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [me]);

  const needle = chatQ.trim().toLowerCase();
  const visible = messages.filter((m) => !hidden.has(m.id) && !(m.expires_at && new Date(m.expires_at) < new Date()) && (!needle || previewText(m).toLowerCase().includes(needle)));

  useEffect(() => { bottomRef.current?.scrollIntoView({ block: 'end' }); }, [visible.length, activeId]);

  // Marque comme lu (déclenche les ✓✓ chez l'autre).
  useEffect(() => {
    if (!activeId || !messages.length) return;
    const last = messages[messages.length - 1];
    if (last.sender_id === me || lastMarked.current === last.id) return;
    lastMarked.current = last.id;
    supabase.from('conversation_members').update({ last_read_at: new Date().toISOString() }).eq('conversation_id', activeId).eq('user_id', me)
      .then(() => setConvs((cs) => cs.map((c) => (c.id === activeId ? { ...c, unread: 0 } : c))));
  }, [messages, activeId]);

  useEffect(() => {
    const t = taRef.current;
    if (!t) return;
    t.style.height = 'auto';
    t.style.height = Math.min(t.scrollHeight, 124) + 'px';
  }, [text, activeId]);

  useEffect(() => {
    const q = query.trim().replace(/[%,()]/g, '');
    if (q.length < 2) { setResults([]); return undefined; }
    const t = setTimeout(async () => {
      const { data } = await supabase.from('profiles').select('*')
        .or(`first_name.ilike.%${q}%,last_name.ilike.%${q}%,username.ilike.%${q}%`).neq('id', me).limit(8);
      setResults(data || []);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (!rec) return undefined;
    const t = setInterval(() => setRecTime(Date.now() - rec.start), 250);
    return () => clearInterval(t);
  }, [rec]);

  const startWith = async (p) => {
    try {
      if (tab === 'media' && !friendIds.includes(p.id)) {
        const { error: fe } = await supabase.from('friend_requests').insert({ recipient_id: p.id });
        setQuery('');
        setResults([]);
        setInfo(fe && !/duplicate|unique/i.test(fe.message) ? 'Invitation impossible : ' + fe.message : 'Invitation envoyée à ' + fullName(p) + '. Tu pourras lui écrire quand elle sera acceptée.');
        return;
      }
      const id = await getOrCreateConversation(me, p.id, tab);
      setFoundList(null);
      setSearchIn('');
      setQuery('');
      setResults([]);
      await loadConvs();
      setActiveId(id);
    } catch (e) {
      setInfo('Impossible d’ouvrir la discussion : ' + (e.message || e));
    }
  };

  const createGroup = async (list, title) => {
    setPicker(null);
    try {
      const { data: conv, error } = await supabase.from('conversations').insert({ is_group: true, title, channel: tab }).select('id').single();
      if (error) throw error;
      const rows = [{ conversation_id: conv.id, user_id: me }, ...list.map((p) => ({ conversation_id: conv.id, user_id: p.id }))];
      const { error: e2 } = await supabase.from('conversation_members').insert(rows);
      if (e2) throw e2;
      await loadConvs();
      setActiveId(conv.id);
    } catch (e) {
      setInfo('Création du groupe impossible : ' + (e.message || e));
    }
  };

  const addMembers = async (list) => {
    setPicker(null);
    const { error } = await supabase.from('conversation_members').insert(list.map((p) => ({ conversation_id: activeId, user_id: p.id })));
    if (error) setInfo('Ajout impossible (seul le créateur du groupe peut ajouter) : ' + error.message);
    else { loadMembers(activeId); }
  };

  const leaveGroup = async () => {
    setMenuOpen(false);
    setInfoOpen(false);
    await supabase.from('conversation_members').delete().eq('conversation_id', activeId).eq('user_id', me);
    setActiveId(null);
    loadConvs();
  };

  // Envoi générique d'un message (répond au message cité s'il y en a un).
  const post = async (fields) => {
    if (!activeId) return false;
    setInfo('');
    const row = { conversation_id: activeId, body: '', ...fields };
    if (replyTo) row.reply_to = replyTo.id;
    const { error } = await supabase.from('messages').insert(row);
    if (error) { setInfo('Message refusé : ' + error.message); return false; }
    setReplyTo(null);
    loadMessages(activeId);
    loadConvs();
    return true;
  };

  const sendText = async () => {
    const body = text.trim();
    if (!activeId || !body) return;
    if (editing) {
      const { error } = await supabase.from('messages').update({ body, edited_at: new Date().toISOString() }).eq('id', editing.id);
      if (error) setInfo('Modification refusée : ' + error.message);
      setEditing(null);
      setText('');
      loadMessages(activeId);
      return;
    }
    setText('');
    setShowStickers(false);
    if (!(await post({ body }))) setText(body);
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && window.matchMedia && matchMedia('(pointer:fine)').matches) {
      e.preventDefault();
      sendText();
    }
  };

  const onType = (v) => {
    setText(v);
    const now = Date.now();
    if (v && typingCh.current && now - lastTyping.current > 2500) {
      lastTyping.current = now;
      typingCh.current.send({ type: 'broadcast', event: 'typing', payload: { uid: me, name: currentUser?.first_name || fullName(currentUser) } });
    }
  };

  const sendFile = async (f) => {
    setShowAttach(false);
    if (!f || !activeId) return;
    setInfo('Envoi du fichier…');
    try {
      const url = await uploadMedia(f, 'messages', me);
      const ok = await post({ attachment_url: url, attachment_type: mediaKind(f) });
      if (ok) setInfo('');
    } catch (ex) {
      setInfo('Fichier refusé : ' + (ex.message || ex));
    }
  };

  const onAttachAction = (k) => {
    setShowAttach(false);
    if (k === 'poll') setPollOpen(true);
    if (k === 'contact') setPicker('contact');
    if (k === 'location') {
      if (!navigator.geolocation) { setInfo('Position indisponible sur cet appareil.'); return; }
      setInfo('Recherche de ta position…');
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const body = pos.coords.latitude.toFixed(5) + ',' + pos.coords.longitude.toFixed(5);
          if (await post({ body, attachment_type: 'location' })) setInfo('');
        },
        () => setInfo('Autorise la localisation pour partager ta position.'),
        { enableHighAccuracy: true, timeout: 15000 }
      );
    }
  };

  const react = async (m, emoji) => {
    setSheetMsg(null);
    const mine = (m.reactions || []).find((r) => r.user_id === me);
    if (mine && mine.emoji === emoji) await supabase.from('message_reactions').delete().eq('message_id', m.id).eq('user_id', me);
    else await supabase.from('message_reactions').upsert({ message_id: m.id, user_id: me, emoji }, { onConflict: 'message_id,user_id' });
    loadMessages(activeId);
  };

  const vote = async (m, i) => {
    await supabase.from('poll_votes').upsert({ message_id: m.id, user_id: me, option_index: i }, { onConflict: 'message_id,user_id' });
    loadMessages(activeId);
  };

  const delForMe = async (m) => {
    setSheetMsg(null);
    await supabase.from('message_hidden').insert({ user_id: me, message_id: m.id });
    setHidden((h) => new Set([...h, m.id]));
  };

  const delForAll = async (m) => {
    setSheetMsg(null);
    const { error } = await supabase.from('messages').delete().eq('id', m.id);
    if (error) setInfo('Suppression refusée : ' + error.message);
    loadMessages(activeId);
    loadConvs();
  };

  const forwardTo = async (convId) => {
    const m = forwardMsg;
    setForwardMsg(null);
    const { error } = await supabase.from('messages').insert({ conversation_id: convId, body: m.body || '', attachment_url: m.attachment_url, attachment_type: m.attachment_type, forwarded: true });
    setInfo(error ? 'Transfert refusé : ' + error.message : 'Message transféré ✓');
    loadConvs();
  };

  const setEph = async (secs) => {
    setEphOpen(false);
    const { error } = await supabase.rpc('omegia_set_ephemeral', { conv: activeId, secs });
    if (error) setInfo('Réglage refusé : ' + error.message);
    loadConvs();
  };

  const toggleBlock = async () => {
    setMenuOpen(false);
    if (!peer) return;
    if (blocked) await supabase.from('user_blocks').delete().eq('blocker_id', me).eq('blocked_id', peer.id);
    else await supabase.from('user_blocks').insert({ blocker_id: me, blocked_id: peer.id });
    setBlocked(!blocked);
  };

  const sendReport = async () => {
    const r = reason.trim().slice(0, 200);
    if (!r || !peer) return;
    const { error } = await supabase.from('reports').insert({ reporter_id: me, target_type: 'profile', target_id: peer.id, reason: r });
    setReportOpen(false);
    setReason('');
    setInfo(error ? 'Signalement impossible : ' + error.message : 'Signalement envoyé. Merci.');
  };

  const startRec = async () => {
    setRecErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
      const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks = [];
      mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      mr.start(200);
      setRecTime(0);
      setRec({ mr, chunks, stream, start: Date.now() });
    } catch (e) {
      setInfo('Autorise le micro pour enregistrer un vocal.');
    }
  };

  const cancelRec = () => {
    if (rec) {
      try { if (rec.mr.state !== 'inactive') rec.mr.stop(); } catch (e) { /* déjà arrêté */ }
      rec.stream.getTracks().forEach((t) => t.stop());
    }
    setRec(null);
    setRecErr('');
  };

  const sendRec = async () => {
    if (!rec || recBusy) return;
    setRecBusy(true);
    setRecErr('');
    try {
      await new Promise((res) => {
        if (rec.mr.state === 'inactive') return res();
        rec.mr.onstop = () => res();
        rec.mr.stop();
      });
      rec.stream.getTracks().forEach((t) => t.stop());
      const type = (rec.mr.mimeType || 'audio/webm').split(';')[0] || 'audio/webm';
      const blob = new Blob(rec.chunks, { type });
      if (!blob.size) throw new Error('Enregistrement vide.');
      const file = new File([blob], 'note-vocale.' + (type.includes('mp4') ? 'm4a' : 'webm'), { type });
      const url = await uploadMedia(file, 'messages', me);
      if (!(await post({ attachment_url: url, attachment_type: 'audio' }))) throw new Error('envoi refusé');
      setRec(null);
    } catch (ex) {
      setRecErr('Échec : ' + (ex.message || ex) + ' — touche ➤ pour réessayer.');
    } finally {
      setRecBusy(false);
    }
  };

  const others = members.filter((x) => x.user_id !== me);
  const seenBy = (m) => others.length > 0 && others.every((x) => x.last_read_at && new Date(x.last_read_at) >= new Date(m.created_at));
  const nameOf = (uid) => fullName(members.find((x) => x.user_id === uid)?.profile);
  const typingNames = Object.values(typers).map((t) => t.name || 'Quelqu’un');
  const peerOnline = peer && online.includes(peer.id);
  let status = '';
  if (typingNames.length) status = isGroup ? typingNames.join(', ') + ' écrit…' : 'en train d’écrire…';
  else if (isGroup) status = members.length + ' membres';
  else if (peerOnline) status = 'En ligne';
  else if (peer?.last_seen_at) status = 'Vu ' + timeAgo(peer.last_seen_at).toLowerCase();
  const title = isGroup ? active?.title || 'Groupe' : fullName(peer);
  const showList = !activeId;
  const ephLabel = EPH.find((e) => e[0] === (active?.eph || null))?.[1];
  const canWrite = !blocked;

  const convAvatar = (c, cls) => (c.is_group
    ? <span className={`${cls} rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center flex-shrink-0`}><Users className='w-1/2 h-1/2 text-white' /></span>
    : <span className={`relative ${cls} flex-shrink-0`}>
      <img src={avatarUrl(c.peer)} alt='' className='w-full h-full rounded-full object-cover' />
      {c.peer && online.includes(c.peer.id) && <span className='absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-900' />}
    </span>);

  const phoneBox = tab === 'chat' && (
    <div className='p-3 border-b border-slate-800 space-y-2'>
      {!phone ? (
        <div className='space-y-1.5'>
          <div className='text-[11px] text-slate-400'>Ajoute ton numéro avec l’indicatif (ex. +229 97 00 00 00) pour que tes proches te trouvent.</div>
          <div className='flex space-x-2'>
            <input value={myIn} onChange={(e) => setMyIn(e.target.value)} inputMode='tel' placeholder='+229…' className='flex-1 bg-slate-950 border border-slate-800 rounded-full py-2 px-3 text-xs focus:outline-none focus:border-purple-500' />
            <button type='button' onClick={savePhone} disabled={myIn.replace(/\D/g, '').length < 8} className='px-3 rounded-full bg-purple-600 text-xs font-semibold disabled:opacity-40'>OK</button>
          </div>
        </div>
      ) : (
        <div className='text-[11px] text-slate-400'>Ton numéro : +{phone.phone} · non vérifié <button type='button' onClick={() => setPhone(null)} className='underline text-purple-300 ml-1'>Changer</button></div>
      )}
      <div className='flex space-x-2'>
        <input value={searchIn} onChange={(e) => setSearchIn(e.target.value)} inputMode='tel' placeholder='Numéro de ton contact (+indicatif…)' className='flex-1 bg-slate-950 border border-slate-800 rounded-full py-2 px-3 text-xs focus:outline-none focus:border-purple-500' />
        <button type='button' onClick={findPhone} disabled={searchIn.replace(/\D/g, '').length < 8} className='p-2 rounded-full bg-slate-800 text-purple-300 disabled:opacity-40'><Search className='w-4 h-4' /></button>
      </div>
      {foundList && foundList.length === 0 && <div className='text-[11px] text-slate-500'>Aucun membre OMEGIA avec ce numéro.</div>}
      {(foundList || []).map((p) => (
        <button key={p.id} type='button' onClick={() => startWith(p)} className='w-full flex items-center space-x-3 px-2 py-2 rounded-xl hover:bg-slate-800 text-left'>
          <img src={avatarUrl(p)} alt='' className='w-9 h-9 rounded-full object-cover' />
          <span className='text-sm flex-1 truncate'>{fullName(p)}</span>
          <Plus className='w-4 h-4 text-purple-400' />
        </button>
      ))}
    </div>
  );

  const toggleSaved = (key, list, setList, texts) => {
    const on = list.includes(activeId);
    const next = on ? list.filter((x) => x !== activeId) : [...list, activeId];
    setList(next);
    writeLS(key, next);
    setDropOpen(false);
    setInfo(texts[on ? 0 : 1]);
  };
  const closeDrop = () => setDropOpen(false);
  const changeTheme = (next) => { setTheme(next); return saveTheme(next); };
  // Quand le clavier s'ouvre ou se ferme, on garde le dernier message visible.
  useEffect(() => { bottomRef.current?.scrollIntoView({ block: 'end' }); }, [vp.height]);
  const dropGroups = [
    [
      { label: 'Afficher le contact', onClick: () => { closeDrop(); if (isGroup) setInfoOpen(true); else setContactOpen(true); } },
      { label: 'Rechercher', onClick: () => { closeDrop(); setSearchOpen(true); } },
      { label: lists.includes(activeId) ? 'Retirer de la liste' : 'Ajouter à la liste', onClick: () => toggleSaved('om-chat-list', lists, setLists, ['Retiré de ta liste.', 'Ajouté à ta liste ✓']) },
      { label: 'Médias, liens et docs', onClick: () => { closeDrop(); setMediaOpen(true); } },
      { label: 'Thème', onClick: () => { closeDrop(); setThemeOpen(true); } },
      { label: muted.includes(activeId) ? 'Désactiver le mode silencieux' : 'Mode silencieux', onClick: () => toggleSaved('om-chat-muted', muted, setMuted, ['Mode silencieux désactivé.', 'Mode silencieux activé pour cette discussion 🔕']) },
    ],
    [{ label: 'Nouveau groupe', onClick: () => { closeDrop(); setPicker('group'); } }],
  ];
  const dropMore = [
    { label: 'Messages éphémères' + (ephLabel && active?.eph ? ' (' + ephLabel + ')' : ''), onClick: () => { closeDrop(); setEphOpen(true); } },
    { label: 'Réponse automatique par IA', onClick: () => { closeDrop(); setAutoOpen(true); } },
    isGroup && { label: 'Infos du groupe', onClick: () => { closeDrop(); setInfoOpen(true); } },
    isGroup && active?.created_by === me && { label: 'Ajouter des membres', onClick: () => { closeDrop(); setPicker('add'); } },
    isGroup && { label: 'Quitter le groupe', danger: true, onClick: () => { closeDrop(); leaveGroup(); } },
    !isGroup && peer && { label: blocked ? 'Débloquer ce contact' : 'Bloquer ce contact', danger: !blocked, onClick: () => { closeDrop(); toggleBlock(); } },
    !isGroup && peer && { label: 'Signaler ce contact', danger: true, onClick: () => { closeDrop(); setReportOpen(true); } },
  ].filter(Boolean);

  const menuItem = (icon, label, fn, danger) => (
    <button type='button' onClick={fn} className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-slate-800 text-sm text-left ${danger ? 'text-red-400' : ''}`}>
      {icon}<span>{label}</span>
    </button>
  );

  return (
    <div className='max-w-5xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex text-slate-100' style={{ height: 'calc(100vh - 11.5rem)' }}>
      {/* Liste des discussions */}
      <aside className={`${showList ? 'flex' : 'hidden'} md:flex w-full md:w-80 flex-col border-r border-slate-800`}>
        <div className='flex border-b border-slate-800'>
          {[['media', 'OMEGIA Médias'], ['chat', 'OMEGIA Chat']].map(([k, l]) => (
            <button key={k} type='button' onClick={() => { setTab(k); setActiveId(null); }} className={`flex-1 py-2.5 text-xs font-bold flex items-center justify-center ${tab === k ? 'text-purple-300 border-b-2 border-purple-500' : 'text-slate-400'}`}>
              {k === 'chat' && <Phone className='w-3.5 h-3.5 mr-1' />}{l}
            </button>
          ))}
        </div>
        <div className='p-3 border-b border-slate-800 space-y-2'>
          <div className='flex items-center justify-between'>
            <h2 className='font-bold text-sm text-white'>Discussions</h2>
            <div className='flex items-center space-x-2'>
              <button type='button' onClick={() => setPicker('group')} className='p-2 rounded-full bg-slate-800 text-purple-300' title='Nouveau groupe'><Users className='w-4 h-4' /></button>
              <button type='button' onClick={() => setAutoOpen(true)} className={`relative p-2 rounded-full ${autoOn ? 'bg-emerald-900/40 text-emerald-300' : 'bg-slate-800 text-slate-300'}`} title='Réponse automatique par IA'>
                <Bot className='w-4 h-4' />
              </button>
            </div>
          </div>
          <div className={tab === 'media' ? 'relative' : 'hidden'}>
            <Search className='absolute left-3 top-2.5 w-4 h-4 text-slate-500' />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder='Trouver un membre pour discuter…' className='w-full bg-slate-950 border border-slate-800 rounded-full py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500' />
          </div>
        </div>
        <div className='flex-1 overflow-y-auto'>
          {phoneBox}
          {tab === 'media' && results.length > 0 && (
            <div className='border-b border-slate-800'>
              {results.map((p) => (
                <button key={p.id} type='button' onClick={() => startWith(p)} className='w-full flex items-center space-x-3 px-3 py-2.5 hover:bg-slate-800 text-left'>
                  <img src={avatarUrl(p)} alt='' className='w-9 h-9 rounded-full object-cover' />
                  <div className='min-w-0'>
                    <div className='text-sm font-semibold text-white truncate'>{fullName(p)}</div>
                    {p.username && <div className='text-[11px] text-slate-400'>@{p.username}</div>}
                  </div>
                  <Plus className='w-4 h-4 text-purple-400 ml-auto' />
                </button>
              ))}
            </div>
          )}
          {convs.length === 0 && results.length === 0 && (
            <div className='p-6 text-center text-xs text-slate-500'>Aucune discussion pour le moment. Cherche un membre ci-dessus ou crée un groupe.</div>
          )}
          {convs.filter((c) => c.channel === tab).map((c) => (
            <button key={c.id} type='button' onClick={() => setActiveId(c.id)} className={`w-full flex items-center space-x-3 px-3 py-3 text-left hover:bg-slate-800 ${c.id === activeId ? 'bg-slate-800/70' : ''}`}>
              {convAvatar(c, 'w-11 h-11')}
              <div className='min-w-0 flex-1'>
                <div className='flex items-center justify-between'>
                  <span className='text-sm font-semibold text-white truncate'>{c.is_group ? c.title || 'Groupe' : fullName(c.peer)}</span>
                  <span className='text-[10px] text-slate-500 flex-shrink-0 ml-2'>{c.last ? timeAgo(c.last.created_at) : ''}</span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-xs text-slate-400 truncate'>{previewText(c.last) || 'Nouvelle discussion'}</span>
                  {c.unread > 0 && <span className='ml-2 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-[10px] font-bold text-white flex items-center justify-center'>{c.unread}</span>}
                </div>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Conversation */}
      <section className={`${showList ? 'hidden md:flex' : 'flex fixed inset-0 z-[45] md:static md:inset-auto md:z-auto'} flex-1 flex-col min-w-0 bg-[#0b141a]`} style={vp.mobile && !showList ? { top: vp.top, bottom: 'auto', height: vp.height } : undefined}>
        {!activeId ? (
          <div className='flex-1 flex items-center justify-center text-sm text-slate-500'>Choisis une discussion</div>
        ) : (
          <>
            <div className='flex items-center gap-1 px-2 pb-2 bg-[#0b141a] border-b border-white/5' style={{ paddingTop: 'calc(env(safe-area-inset-top) + 8px)' }}>
              <button type='button' onClick={() => setActiveId(null)} className='md:hidden p-1.5 rounded-lg hover:bg-slate-800'>
                <ArrowLeft className='w-5 h-5' />
              </button>
              {active && convAvatar(active, 'w-10 h-10')}
              <button type='button' onClick={() => isGroup && setInfoOpen(true)} className='min-w-0 flex-1 text-left'>
                <div className='text-sm font-bold text-white truncate'>{title}</div>
                <div className={`text-[11px] truncate ${typingNames.length || peerOnline ? 'text-emerald-400' : 'text-slate-400'}`}>{status}</div>
              </button>
              <button type='button' onClick={() => setInfo('📞 Les appels audio et vidéo arrivent bientôt dans OMEGIA.')} className='p-2 rounded-full hover:bg-slate-800' title='Appel audio'><Phone className='w-5 h-5' /></button>
              <button type='button' onClick={() => setInfo('📹 Les appels audio et vidéo arrivent bientôt dans OMEGIA.')} className='p-2 rounded-full hover:bg-slate-800' title='Appel vidéo'><Video className='w-5 h-5' /></button>
              <button type='button' onClick={() => setDropOpen(true)} className='p-2 rounded-full hover:bg-slate-800'><MoreVertical className='w-5 h-5' /></button>
            </div>
            {searchOpen && (
              <div className='flex items-center gap-2 px-3 py-2 bg-[#0b141a] border-b border-white/5'>
                <Search className='w-4 h-4 text-slate-400' />
                <input autoFocus value={chatQ} onChange={(e) => setChatQ(e.target.value)} placeholder='Rechercher dans la discussion' className='flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none' />
                <button type='button' onClick={() => { setSearchOpen(false); setChatQ(''); }} className='p-1 text-slate-400'><X className='w-4 h-4' /></button>
              </div>
            )}
            {active?.eph ? <div className='mx-3 mt-2 px-3 py-1.5 rounded-xl bg-slate-800 text-[11px] text-slate-300 flex items-center'><Clock className='w-3.5 h-3.5 mr-2' />Messages éphémères : {ephLabel}</div> : null}
            {peerAuto && (
              <div className='mx-3 mt-2 px-3 py-2 rounded-xl bg-slate-800 text-[12px] text-slate-200'>🤖 Les réponses de cette personne sont assurées par son assistant IA pendant qu’elle est indisponible.</div>
            )}
            <div className='flex-1 overflow-y-auto p-3 space-y-2' style={{ ...wallpaperStyle(theme), fontFamily: chatFont(theme) }}>
              {visible.map((m, i) => {
                const mine = m.sender_id === me;
                const newDay = i === 0 || new Date(visible[i - 1].created_at).toDateString() !== new Date(m.created_at).toDateString();
                return (
                  <div key={m.id}>
                    {newDay && <div className='text-center my-2'><span className='px-3 py-1 rounded-full bg-slate-800 text-[11px] text-slate-400'>{dayLabel(m.created_at)}</span></div>}
                    <MessageBubble
                      m={m}
                      mine={mine}
                      me={me}
                      seen={seenBy(m)}
                      senderName={isGroup ? nameOf(m.sender_id) : null}
                      contact={contacts[m.body]}
                      replyAuthor={m.reply ? (m.reply.sender_id === me ? 'Toi' : nameOf(m.reply.sender_id)) : null}
                      onMenu={setSheetMsg}
                      onReact={react}
                      onVote={vote}
                      onOpenContact={(id) => startWith({ id })}
                      theme={theme}
                    />
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {info && <div className='mx-3 mb-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-200 flex justify-between'><span>{info}</span><button type='button' onClick={() => setInfo('')}><X className='w-3.5 h-3.5' /></button></div>}

            {!canWrite ? (
              <div className='p-3 border-t border-slate-800 text-center text-xs text-slate-400'>
                Tu as bloqué ce contact. <button type='button' onClick={toggleBlock} className='text-purple-300 underline'>Débloquer</button>
              </div>
            ) : rec ? (
              <div className='p-3 border-t border-slate-800 space-y-2'>
                <div className='flex items-center h-11 px-4 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white'>
                  <span className='w-2.5 h-2.5 rounded-full bg-red-400 animate-pulse mr-3' />
                  <span className='flex-1 text-xs'>Enregistrement…</span>
                  <span className='text-sm font-semibold tabular-nums'>{clock(recTime)}</span>
                </div>
                {recErr && <div className='text-xs text-red-300 text-center'>{recErr}</div>}
                {recBusy && <div className='text-xs text-slate-400 text-center'>Envoi en cours…</div>}
                <div className='flex items-center justify-between px-2'>
                  <button type='button' onClick={cancelRec} disabled={recBusy} className='p-2.5 text-slate-400 hover:text-red-400 disabled:opacity-40'><Trash2 className='w-6 h-6' /></button>
                  <button type='button' onClick={sendRec} disabled={recBusy} className='p-2.5 text-purple-400 hover:text-purple-300 disabled:opacity-40'><Send className='w-7 h-7' /></button>
                </div>
              </div>
            ) : (
              <div className='border-t border-slate-800'>
                {(replyTo || editing) && (
                  <div className='mx-2 mt-2 px-3 py-1.5 rounded-xl bg-slate-800 border-l-2 border-purple-400 text-xs flex items-center justify-between'>
                    <span className='truncate'>{editing ? '✏️ Modification du message' : '↩️ ' + (replyTo.sender_id === me ? 'Toi' : nameOf(replyTo.sender_id)) + ' : ' + previewText(replyTo)}</span>
                    <button type='button' onClick={() => { setReplyTo(null); setEditing(null); setText(''); }}><X className='w-4 h-4' /></button>
                  </div>
                )}
                {showSug && (
                  <div className='flex gap-2 overflow-x-auto px-3 pt-2'>
                    {SUGGESTIONS.map((s) => (
                      <button key={s} type='button' onClick={() => { setText((t) => (t ? t + ' ' : '') + s); setShowSug(false); taRef.current?.focus(); }} className='flex-shrink-0 px-3 py-1.5 rounded-full bg-[#1f2c34] text-[13px] text-slate-200'>{s}</button>
                    ))}
                  </div>
                )}
                {showAttach && <div className='pt-2'><AttachMenu onFile={sendFile} onAction={onAttachAction} /></div>}
                <div className='m-2 px-3 pt-2 pb-2 rounded-3xl bg-[#1f2c34] flex flex-wrap items-center' style={{ marginBottom: vp.keyboard ? 8 : 'calc(env(safe-area-inset-bottom) + 8px)' }}>
                  <button type='button' onClick={() => { setShowSug((v) => !v); setShowStickers(false); setShowAttach(false); }} className='order-2 mr-1 px-4 py-1.5 rounded-full border border-slate-600 text-sm text-slate-300'>Suggestions</button>
                  <button type='button' onClick={() => { setShowStickers((v) => !v); setShowAttach(false); }} className='order-3 p-2.5 text-slate-300 hover:text-white' title='Emojis et stickers'><Smile className='w-5 h-5' /></button>
                  <textarea ref={taRef} rows={1} value={text} onChange={(e) => onType(e.target.value)} onKeyDown={onKey} maxLength={5000} placeholder='Message' className='order-1 basis-full bg-transparent px-1 py-1.5 text-[16px] text-white placeholder-slate-400 focus:outline-none resize-none' style={{ height: 40, maxHeight: 124 }} />
                  <button type='button' onClick={() => { setShowAttach((v) => !v); setShowStickers(false); }} className='order-4 p-2.5 text-slate-300 hover:text-white' title='Joindre'><Paperclip className='w-5 h-5' /></button>
                  <label className='order-5 p-2.5 text-slate-300 hover:text-white cursor-pointer' title='Appareil photo'>
                    <Camera className='w-5 h-5' />
                    <input type='file' accept='image/*' capture='environment' className='hidden' onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) sendFile(f); }} />
                  </label>
                  {text.trim() ? (
                    <button type='button' onClick={sendText} className='order-6 ml-auto w-11 h-11 flex items-center justify-center rounded-full bg-white text-slate-900'><Send className='w-5 h-5' /></button>
                  ) : (
                    <button type='button' onClick={startRec} className='order-6 ml-auto w-11 h-11 flex items-center justify-center rounded-full bg-white text-slate-900' title='Message vocal'><Mic className='w-5 h-5' /></button>
                  )}
                </div>
                {showStickers && (
                  <StickerPicker
                    me={me}
                    onEmoji={(e) => setText((t) => t + e)}
                    onSticker={(id) => { setShowStickers(false); post({ body: id, attachment_type: 'sticker' }); }}
                    onCustom={(url) => { setShowStickers(false); post({ attachment_url: url, attachment_type: 'sticker' }); }}
                  />
                )}
              </div>
            )}
          </>
        )}
      </section>

      {dropOpen && <ChatMenu groups={dropGroups} more={dropMore} onClose={closeDrop} />}
      {themeOpen && <ThemeSheet theme={theme} onChange={changeTheme} onClose={() => setThemeOpen(false)} />}

      {contactOpen && peer && (
        <Sheet title='Informations du contact' onClose={() => setContactOpen(false)}>
          <div className='-mx-4 -mt-2 space-y-4 pb-4'>
            <div className='flex flex-col items-center bg-slate-800/70 px-4 py-6 text-center'>
              <img src={avatarUrl(peer)} alt='' className='h-28 w-28 rounded-full border-2 border-purple-400 object-cover' />
              <div className='mt-3 text-xl font-bold text-white'>{fullName(peer)}</div>
              {peer.username && <div className='mt-1 text-sm text-slate-400'>@{peer.username}</div>}
              {status && <div className='mt-2 max-w-sm text-sm text-slate-300'>{status}</div>}
              <div className='mt-4 flex gap-3'>
                <a href={peer.phone ? 'tel:' + peer.phone : undefined} className='rounded-xl bg-slate-700 px-4 py-2 text-xs text-white'>☎ Appeler</a>
                <button type='button' onClick={() => { navigator.clipboard?.writeText(fullName(peer) + (peer.username ? ' @' + peer.username : '')); setInfo('Coordonnées copiées.'); }} className='rounded-xl bg-slate-700 px-4 py-2 text-xs text-white'>Partager</button>
                <button type='button' onClick={() => { setContactOpen(false); setSearchOpen(true); }} className='rounded-xl bg-slate-700 px-4 py-2 text-xs text-white'>⌕ Rechercher</button>
              </div>
            </div>
            <div className='space-y-1 px-4'>
              <div className='text-[11px] font-bold uppercase tracking-wide text-purple-300'>Coordonnées</div>
              {peer.phone && <div className='border-b border-slate-700 py-3'><div className='text-xs text-slate-400'>Téléphone</div><div className='text-sm text-white'>{peer.phone}</div></div>}
              {peer.email && <div className='border-b border-slate-700 py-3'><div className='text-xs text-slate-400'>E-mail</div><div className='break-all text-sm text-white'>{peer.email}</div></div>}
              {peer.bio && <div className='border-b border-slate-700 py-3'><div className='text-xs text-slate-400'>À propos</div><div className='text-sm text-white'>{peer.bio}</div></div>}
              {peer.location && <div className='border-b border-slate-700 py-3'><div className='text-xs text-slate-400'>Localisation</div><div className='text-sm text-white'>{peer.location}</div></div>}
              {peer.website && <div className='border-b border-slate-700 py-3'><div className='text-xs text-slate-400'>Site web</div><a href={peer.website} target='_blank' rel='noreferrer' className='break-all text-sm text-purple-300'>{peer.website}</a></div>}
            </div>
            <div className='space-y-1 px-4'>
              <div className='text-[11px] font-bold uppercase tracking-wide text-purple-300'>Options de discussion</div>
              <button type='button' onClick={() => { setContactOpen(false); setMediaOpen(true); }} className='w-full border-b border-slate-700 py-3 text-left text-sm text-white'>📷 Médias, liens et documents</button>
              <button type='button' onClick={() => { setContactOpen(false); setThemeOpen(true); }} className='w-full border-b border-slate-700 py-3 text-left text-sm text-white'>🎨 Personnaliser le thème</button>
              <div className='border-b border-slate-700 py-3 text-sm text-slate-300'>🔒 Sécurité et confidentialité : discussion protégée par les paramètres du compte.</div>
              <div className='border-b border-slate-700 py-3 text-sm text-slate-300'>👥 Groupes en commun : affichés lorsqu'ils sont disponibles.</div>
              <button type='button' onClick={() => { setContactOpen(false); setPicker('group'); }} className='w-full border-b border-slate-700 py-3 text-left text-sm text-white'>＋ Créer un groupe avec ce contact</button>
              <button type='button' onClick={() => { setContactOpen(false); setDropOpen(true); }} className='w-full py-3 text-left text-sm text-red-400'>Signaler ou bloquer ce contact</button>
            </div>
          </div>
        </Sheet>
      )}

      {mediaOpen && <MediaSheet messages={messages.filter((m) => !hidden.has(m.id))} onClose={() => setMediaOpen(false)} />}

      <AutoReplyModal isOpen={autoOpen} onClose={() => setAutoOpen(false)} currentUser={currentUser} onChanged={setAutoOn} />

      {/* Actions sur un message */}
      {sheetMsg && (
        <Sheet onClose={() => setSheetMsg(null)}>
          <div className='flex justify-around mb-2 pb-2 border-b border-slate-800'>
            {QUICK.map((e) => <button key={e} type='button' onClick={() => react(sheetMsg, e)} className='text-3xl p-1 hover:scale-110 transition'>{e}</button>)}
          </div>
          {menuItem(<CornerUpLeft className='w-4 h-4' />, 'Répondre', () => { setReplyTo(sheetMsg); setEditing(null); setSheetMsg(null); taRef.current?.focus(); })}
          {sheetMsg.body && !sheetMsg.attachment_type && menuItem(<Copy className='w-4 h-4' />, 'Copier', () => { navigator.clipboard?.writeText(sheetMsg.body); setSheetMsg(null); })}
          {menuItem(<Forward className='w-4 h-4' />, 'Transférer', () => { setForwardMsg(sheetMsg); setSheetMsg(null); })}
          {sheetMsg.sender_id === me && !sheetMsg.attachment_type && menuItem(<Pencil className='w-4 h-4' />, 'Modifier', () => { setEditing(sheetMsg); setReplyTo(null); setText(sheetMsg.body); setSheetMsg(null); taRef.current?.focus(); })}
          {menuItem(<Trash2 className='w-4 h-4' />, 'Supprimer pour moi', () => delForMe(sheetMsg), true)}
          {sheetMsg.sender_id === me && menuItem(<Trash2 className='w-4 h-4' />, 'Supprimer pour tous', () => delForAll(sheetMsg), true)}
        </Sheet>
      )}

      {/* Transfert */}
      {forwardMsg && (
        <Sheet title='Transférer à…' onClose={() => setForwardMsg(null)}>
          {convs.map((c) => (
            <button key={c.id} type='button' onClick={() => forwardTo(c.id)} className='w-full flex items-center space-x-3 px-2 py-2 rounded-xl hover:bg-slate-800 text-left'>
              {convAvatar(c, 'w-9 h-9')}
              <span className='text-sm truncate'>{c.is_group ? c.title || 'Groupe' : fullName(c.peer)}</span>
            </button>
          ))}
        </Sheet>
      )}

      {/* Menu de la discussion */}
      {menuOpen && (
        <Sheet onClose={() => setMenuOpen(false)}>
          {menuItem(<Clock className='w-4 h-4' />, 'Messages éphémères' + (ephLabel && active?.eph ? ' (' + ephLabel + ')' : ''), () => { setMenuOpen(false); setEphOpen(true); })}
          {isGroup && menuItem(<Users className='w-4 h-4' />, 'Infos du groupe', () => { setMenuOpen(false); setInfoOpen(true); })}
          {isGroup && active?.created_by === me && menuItem(<Plus className='w-4 h-4' />, 'Ajouter des membres', () => { setMenuOpen(false); setPicker('add'); })}
          {isGroup && menuItem(<X className='w-4 h-4' />, 'Quitter le groupe', leaveGroup, true)}
          {!isGroup && peer && menuItem(<X className='w-4 h-4' />, blocked ? 'Débloquer ce contact' : 'Bloquer ce contact', toggleBlock, !blocked)}
          {!isGroup && peer && menuItem(<MoreVertical className='w-4 h-4' />, 'Signaler ce contact', () => { setMenuOpen(false); setReportOpen(true); }, true)}
        </Sheet>
      )}

      {ephOpen && (
        <Sheet title='Messages éphémères' onClose={() => setEphOpen(false)}>
          <p className='text-xs text-slate-400 mb-2'>Les nouveaux messages disparaissent automatiquement après la durée choisie.</p>
          {EPH.map(([v, l]) => menuItem(<span className={`w-4 h-4 rounded-full border ${(active?.eph || null) === v ? 'bg-purple-500 border-purple-400' : 'border-slate-500'}`} />, l, () => setEph(v)))}
        </Sheet>
      )}

      {infoOpen && (
        <Sheet title={active?.title || 'Groupe'} onClose={() => setInfoOpen(false)}>
          <div className='text-xs text-slate-400 mb-2'>{members.length} membres</div>
          {members.map((x) => (
            <div key={x.user_id} className='flex items-center space-x-3 px-2 py-1.5'>
              <img src={avatarUrl(x.profile)} alt='' className='w-8 h-8 rounded-full object-cover' />
              <span className='text-sm flex-1 truncate'>{fullName(x.profile)}{x.user_id === me ? ' (toi)' : ''}</span>
              {x.user_id === active?.created_by && <span className='text-[10px] text-purple-300'>admin</span>}
            </div>
          ))}
        </Sheet>
      )}

      {reportOpen && (
        <Sheet title='Signaler ce contact' onClose={() => setReportOpen(false)}>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} rows={3} placeholder='Explique brièvement le problème' className='w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-500' />
          <button type='button' disabled={!reason.trim()} onClick={sendReport} className='mt-2 w-full py-2.5 rounded-xl bg-red-600 text-sm font-semibold disabled:opacity-40'>Envoyer le signalement</button>
        </Sheet>
      )}

      {pollOpen && <PollComposer onClose={() => setPollOpen(false)} onSubmit={(p) => { setPollOpen(false); post({ body: JSON.stringify(p), attachment_type: 'poll' }); }} />}

      {picker === 'contact' && <FriendPicker me={me} friendIds={friendIds} title='Partager un contact' onClose={() => setPicker(null)} onConfirm={(l) => { setPicker(null); post({ body: l[0].id, attachment_type: 'contact' }); }} />}
      {picker === 'group' && <FriendPicker me={me} friendIds={friendIds} title='Nouveau groupe' multi askTitle confirmLabel='Créer le groupe' onClose={() => setPicker(null)} onConfirm={createGroup} />}
      {picker === 'add' && <FriendPicker me={me} friendIds={friendIds} excludeIds={members.map((x) => x.user_id)} title='Ajouter des membres' multi confirmLabel='Ajouter' onClose={() => setPicker(null)} onConfirm={addMembers} />}
    </div>
  );
}
