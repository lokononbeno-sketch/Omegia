import { Check, CheckCheck, MapPin, MoreVertical } from 'lucide-react';
import { avatarUrl, fullName } from '../../lib/utils';
import { stickerById, stickerSrc } from './stickers';
import { DEFAULT_THEME, bubbleStyle } from '../../lib/chatTheme';

export const LABELS = { image: '📷 Photo', video: '🎬 Vidéo', audio: '🎤 Audio', file: '📎 Document', sticker: '🏷️ Sticker', location: '📍 Position', contact: '👤 Contact', poll: '📊 Sondage' };
export const previewText = (m) => {
  if (!m) return '';
  if (m.attachment_type === 'poll') { try { return '📊 ' + JSON.parse(m.body).q; } catch (e) { return LABELS.poll; } }
  if (m.attachment_type) return LABELS[m.attachment_type] || '📎 Fichier';
  return m.body || '';
};

const hhmm = (iso) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

export default function MessageBubble({ m, mine, me, seen, senderName, contact, replyAuthor, onMenu, onReact, onVote, onOpenContact, theme }) {
  let timer = null;
  const press = () => { timer = setTimeout(() => onMenu(m), 450); };
  const release = () => clearTimeout(timer);
  const isSticker = m.attachment_type === 'sticker';
  const grouped = {};
  (m.reactions || []).forEach((r) => { (grouped[r.emoji] = grouped[r.emoji] || []).push(r.user_id); });

  let poll = null;
  if (m.attachment_type === 'poll') { try { poll = JSON.parse(m.body); } catch (e) { poll = null; } }
  const votes = m.votes || [];
  const myVote = votes.find((v) => v.user_id === me)?.option_index;

  let pos = null;
  if (m.attachment_type === 'location') pos = (m.body || '').split(',');

  const st = isSticker ? (m.attachment_url ? null : stickerById(m.body)) : null;

  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'} group`}>
      <div
        className={`relative max-w-[82%] ${isSticker ? '' : `px-3 py-1.5 rounded-2xl break-words ${mine ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}`}
        style={isSticker ? undefined : bubbleStyle(theme || DEFAULT_THEME, mine)}
        onTouchStart={press} onTouchEnd={release} onTouchMove={release}
        onContextMenu={(e) => { e.preventDefault(); onMenu(m); }}
      >
        {senderName && !mine && <div className='text-[11px] font-semibold text-purple-300 mb-0.5'>{senderName}</div>}
        {m.forwarded && <div className='text-[11px] italic opacity-70 mb-0.5'>↪ Transféré</div>}
        {m.reply_to && (
          <div className='mb-1 px-2 py-1 rounded-lg bg-black/25 border-l-2 border-purple-300 text-[12px] opacity-90'>
            <div className='font-semibold text-purple-200 truncate'>{replyAuthor || 'Message'}</div>
            <div className='truncate'>{m.reply ? previewText(m.reply) : 'Message supprimé'}</div>
          </div>
        )}

        {m.attachment_url && m.attachment_type === 'image' && <img src={m.attachment_url} alt='' className='rounded-xl max-h-64 mb-1' loading='lazy' />}
        {m.attachment_url && m.attachment_type === 'video' && <video src={m.attachment_url} controls playsInline className='rounded-xl max-h-64 mb-1' />}
        {m.attachment_url && m.attachment_type === 'audio' && <audio src={m.attachment_url} controls className='max-w-full mb-1' />}
        {m.attachment_url && m.attachment_type === 'file' && <a href={m.attachment_url} target='_blank' rel='noreferrer' className='underline block mb-1'>📎 Ouvrir le document</a>}
        {isSticker && m.attachment_url && <img src={m.attachment_url} alt='' className='w-32 h-32 object-contain' />}
        {st && <img src={stickerSrc(st)} alt={st.t} className='w-32 h-32' />}

        {pos && pos.length === 2 && (
          <a href={`https://www.openstreetmap.org/?mlat=${pos[0]}&mlon=${pos[1]}#map=16/${pos[0]}/${pos[1]}`} target='_blank' rel='noreferrer' className='flex items-center space-x-2 p-2 rounded-xl bg-black/25'>
            <MapPin className='w-6 h-6 text-emerald-300' />
            <span><span className='block font-semibold'>Position partagée</span><span className='text-[11px] underline'>Ouvrir la carte</span></span>
          </a>
        )}

        {m.attachment_type === 'contact' && (
          <button type='button' onClick={() => onOpenContact(m.body)} className='flex items-center space-x-2 p-2 rounded-xl bg-black/25 text-left'>
            <img src={avatarUrl(contact)} alt='' className='w-10 h-10 rounded-full object-cover' />
            <span><span className='block font-semibold'>{fullName(contact)}</span><span className='text-[11px] underline'>Écrire à ce contact</span></span>
          </button>
        )}

        {poll && (
          <div className='min-w-[200px]'>
            <div className='font-semibold mb-1'>📊 {poll.q}</div>
            {poll.o.map((o, i) => {
              const n = votes.filter((v) => v.option_index === i).length;
              const pct = votes.length ? Math.round((n * 100) / votes.length) : 0;
              return (
                <button key={i} type='button' onClick={() => onVote(m, i)} className='block w-full text-left mb-1 rounded-lg bg-black/25 overflow-hidden relative'>
                  <span className='absolute inset-y-0 left-0 bg-purple-400/40' style={{ width: pct + '%' }} />
                  <span className='relative flex justify-between px-2 py-1 text-[13px]'>
                    <span>{myVote === i ? '✓ ' : ''}{o}</span><span>{n}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {!isSticker && !['poll', 'location', 'contact'].includes(m.attachment_type) && m.body ? <span className='whitespace-pre-wrap'>{m.body}</span> : null}
        {m.is_auto && <div className='mt-1 text-[11px] opacity-80'>🤖 Réponse automatique</div>}

        <div className={`mt-0.5 flex items-center justify-end space-x-1 text-[10px] ${isSticker ? 'text-slate-400' : 'opacity-70'}`}>
          {m.edited_at && <span>modifié</span>}
          {m.expires_at && <span>⏳</span>}
          <span>{hhmm(m.created_at)}</span>
          {mine && (seen ? <CheckCheck className='w-3.5 h-3.5 text-sky-400' /> : <Check className='w-3.5 h-3.5' />)}
        </div>

        {Object.keys(grouped).length > 0 && (
          <div className={`flex flex-wrap gap-1 mt-1 ${mine ? 'justify-end' : ''}`}>
            {Object.entries(grouped).map(([e, users]) => (
              <button key={e} type='button' onClick={() => onReact(m, e)} className={`px-1.5 py-0.5 rounded-full text-[12px] border ${users.includes(me) ? 'bg-purple-500/30 border-purple-400' : 'bg-slate-700/60 border-slate-600'}`}>{e} {users.length > 1 ? users.length : ''}</button>
            ))}
          </div>
        )}

        <button type='button' onClick={() => onMenu(m)} className='absolute top-1 -left-7 hidden md:group-hover:block p-1 rounded-full bg-slate-800 text-slate-300' style={mine ? undefined : { left: 'auto', right: '-1.75rem' }}>
          <MoreVertical className='w-4 h-4' />
        </button>
      </div>
    </div>
  );
}
