import { useEffect, useState } from 'react';
import { CircleDashed, CirclePlus, Clapperboard, Download, Flag, Link2, Repeat2, Search, Smile, ThumbsDown, Trash2, X } from 'lucide-react';
import supabase from '../../lib/supabase';
import { getOrCreateConversation } from '../../lib/chat';
import { avatarUrl, fullName } from '../../lib/utils';

const APPS = [
  ['WhatsApp', '#25d366', 'W', (u, t) => 'https://wa.me/?text=' + encodeURIComponent(t + ' ' + u)],
  ['Facebook', '#1877f2', 'f', (u) => 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u)],
  ['Telegram', '#229ed9', 'T', (u, t) => 'https://t.me/share/url?url=' + encodeURIComponent(u) + '&text=' + encodeURIComponent(t)],
  ['SMS', '#0ea5e9', 'S', (u, t) => 'sms:?body=' + encodeURIComponent(t + ' ' + u)],
  ['E-mail', '#f59e0b', '@', (u, t) => 'mailto:?subject=' + encodeURIComponent('Vidéo OMEGIA') + '&body=' + encodeURIComponent(t + ' ' + u)],
];

function Circle({ bg, children, label, onClick }) {
  return (
    <button type='button' onClick={onClick} className='flex-shrink-0 w-[76px] flex flex-col items-center gap-1.5 text-center'>
      <span className='w-14 h-14 rounded-full flex items-center justify-center text-white font-extrabold text-xl' style={{ background: bg }}>{children}</span>
      <span className='text-[11px] leading-tight text-slate-200'>{label}</span>
    </button>
  );
}

// Menu Partager façon TikTok : envoyer à un ami, partager vers une appli, et actions sur la vidéo.
export default function ShareSheet({ reel, me, friendIds = [], onClose, say, onCopy, onNative, onDuo, onDownload, onReact, onDelete, onHide }) {
  const [friends, setFriends] = useState([]);
  const [q, setQ] = useState('');
  const [searching, setSearching] = useState(false);
  const [sent, setSent] = useState([]);
  const text = reel.caption ? reel.caption.slice(0, 80) : 'Regarde cette vidéo sur OMEGIA';

  useEffect(() => {
    if (!friendIds.length) return;
    supabase.from('profiles').select('*').in('id', friendIds.slice(0, 40)).then(({ data }) => setFriends(data || []));
  }, [friendIds.join(',')]);

  const sendTo = async (p) => {
    if (sent.includes(p.id)) return;
    try {
      const cid = await getOrCreateConversation(me, p.id, 'media');
      const { error } = await supabase.from('messages').insert({ conversation_id: cid, body: text, attachment_url: reel.video_url, attachment_type: 'video' });
      if (error) throw error;
      setSent((s) => [...s, p.id]);
    } catch (e) {
      say('Envoi impossible : ' + (e.message || e));
    }
  };

  const add = async (table, row, ok) => {
    const { error } = await supabase.from(table).insert(row);
    say(error ? 'Action impossible : ' + error.message : ok);
    onClose();
  };

  const shown = friends.filter((p) => !q.trim() || fullName(p).toLowerCase().includes(q.trim().toLowerCase()));
  const mine = reel.author_id === me;

  return (
    <div className='fixed inset-0 z-[70] bg-black/60 flex items-end' onClick={onClose}>
      <div className='w-full max-h-[88vh] overflow-y-auto bg-slate-900 rounded-t-3xl pb-4' onClick={(e) => e.stopPropagation()}>
        <div className='flex items-center justify-between px-4 h-14'>
          <button type='button' onClick={() => setSearching((v) => !v)} aria-label='Rechercher un ami'><Search className='w-6 h-6' /></button>
          <div className='text-base font-bold'>Envoyer à</div>
          <button type='button' onClick={onClose} aria-label='Fermer'><X className='w-6 h-6' /></button>
        </div>
        {searching && (
          <div className='px-4 pb-2'><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder='Rechercher un ami' className='w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none' /></div>
        )}

        <div className='flex gap-3 overflow-x-auto px-4 pb-3' style={{ scrollbarWidth: 'none' }}>
          {shown.length === 0 && <div className='text-xs text-slate-500 py-6'>Aucun ami à qui envoyer pour le moment.</div>}
          {shown.map((p) => (
            <button key={p.id} type='button' onClick={() => sendTo(p)} className='flex-shrink-0 w-[76px] flex flex-col items-center gap-1 text-center'>
              <span className='relative'>
                <img src={avatarUrl(p)} alt='' className='w-16 h-16 rounded-full object-cover' />
                {sent.includes(p.id) && <span className='absolute inset-0 rounded-full bg-black/60 flex items-center justify-center text-xl'>✓</span>}
              </span>
              <span className='text-[11px] leading-tight text-slate-200 line-clamp-2'>{sent.includes(p.id) ? 'Envoyé' : fullName(p)}</span>
            </button>
          ))}
        </div>

        <div className='border-t border-slate-800 pt-3'>
          <div className='flex gap-2 overflow-x-auto px-3 pb-3' style={{ scrollbarWidth: 'none' }}>
            <Circle bg='#f5b301' label='Republier' onClick={() => add('posts', { body: reel.caption || '', media_url: reel.video_url, media_type: 'video', visibility: 'public' }, 'Republié sur ton fil ✅')}><Repeat2 className='w-7 h-7' /></Circle>
            {APPS.slice(0, 1).map(([n, c, l, fn]) => <Circle key={n} bg={c} label={n} onClick={() => { window.open(fn(reel.video_url, text), '_blank'); onClose(); }}>{l}</Circle>)}
            <Circle bg='#3b82f6' label='Copier le lien' onClick={() => { onCopy(); onClose(); }}><Link2 className='w-6 h-6' /></Circle>
            <Circle bg='#16a34a' label='Statut' onClick={() => add('statuses', { body: reel.caption || '', media_url: reel.video_url, media_type: 'video' }, 'Ajouté à ton statut ✅')}><CircleDashed className='w-7 h-7' /></Circle>
            {APPS.slice(1).map(([n, c, l, fn]) => <Circle key={n} bg={c} label={n} onClick={() => { window.open(fn(reel.video_url, text), '_blank'); onClose(); }}>{l}</Circle>)}
            <Circle bg='#475569' label='Autres applis' onClick={() => { onNative(); onClose(); }}>⋯</Circle>
          </div>
          <div className='flex gap-2 overflow-x-auto px-3 pt-1' style={{ scrollbarWidth: 'none' }}>
            <Circle bg='#334155' label='Signaler' onClick={() => add('reports', { reporter_id: me, target_type: 'reel', target_id: reel.id, reason: 'Contenu signalé depuis les Réels' }, 'Merci, signalement envoyé')}><Flag className='w-6 h-6' /></Circle>
            <Circle bg='#334155' label='Pas intéressé(e)' onClick={onHide}><ThumbsDown className='w-6 h-6' /></Circle>
            <Circle bg='#334155' label='Télécharger' onClick={onDownload}><Download className='w-6 h-6' /></Circle>
            <Circle bg='#334155' label='Ajouter à la Story' onClick={() => add('stories', { body: reel.caption || '', media_url: reel.video_url, media_type: 'video' }, 'Ajouté à ta Story ✅')}><CirclePlus className='w-6 h-6' /></Circle>
            <Circle bg='#334155' label='Duo' onClick={onDuo}><Clapperboard className='w-6 h-6' /></Circle>
            <Circle bg='#334155' label='Réagir' onClick={onReact}><Smile className='w-6 h-6' /></Circle>
            {mine && <Circle bg='#7f1d1d' label='Supprimer' onClick={onDelete}><Trash2 className='w-6 h-6' /></Circle>}
          </div>
        </div>
      </div>
    </div>
  );
}
