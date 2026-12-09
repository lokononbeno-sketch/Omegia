import { useState } from 'react';
import { FileText } from 'lucide-react';
import Sheet from './Sheet';

const URL_RE = /https?:\/\/[^\s]+/g;

// « Médias, liens et docs » d'une discussion.
export default function MediaSheet({ messages, onClose }) {
  const [tab, setTab] = useState('media');
  const media = messages.filter((m) => m.attachment_url && (m.attachment_type === 'image' || m.attachment_type === 'video'));
  const docs = messages.filter((m) => m.attachment_url && (m.attachment_type === 'file' || m.attachment_type === 'audio'));
  const links = [];
  messages.forEach((m) => {
    if (m.attachment_type || !m.body) return;
    (m.body.match(URL_RE) || []).forEach((u, i) => links.push({ key: m.id + '-' + i, url: u }));
  });
  const tabs = [['media', 'Médias', media.length], ['links', 'Liens', links.length], ['docs', 'Docs', docs.length]];

  return (
    <Sheet title='Médias, liens et docs' onClose={onClose}>
      <div className='flex mb-3 border-b border-slate-800'>
        {tabs.map(([k, l, n]) => (
          <button key={k} type='button' onClick={() => setTab(k)} className={`flex-1 py-2 text-xs font-bold ${tab === k ? 'text-emerald-400 border-b-2 border-emerald-500' : 'text-slate-400'}`}>{l} ({n})</button>
        ))}
      </div>

      {tab === 'media' && (media.length === 0 ? (
        <div className='py-6 text-center text-xs text-slate-500'>Aucune photo ni vidéo dans cette discussion.</div>
      ) : (
        <div className='grid grid-cols-3 gap-1'>
          {media.map((m) => (
            <a key={m.id} href={m.attachment_url} target='_blank' rel='noreferrer' className='block aspect-square bg-slate-800 overflow-hidden rounded-md'>
              {m.attachment_type === 'image'
                ? <img src={m.attachment_url} alt='' className='w-full h-full object-cover' loading='lazy' />
                : <video src={m.attachment_url} muted playsInline className='w-full h-full object-cover' />}
            </a>
          ))}
        </div>
      ))}

      {tab === 'links' && (links.length === 0 ? (
        <div className='py-6 text-center text-xs text-slate-500'>Aucun lien partagé.</div>
      ) : (
        <div className='space-y-1'>
          {links.map((l) => (
            <a key={l.key} href={l.url} target='_blank' rel='noreferrer' className='block px-3 py-2.5 rounded-xl bg-slate-800 text-sm text-sky-300 underline break-all'>{l.url}</a>
          ))}
        </div>
      ))}

      {tab === 'docs' && (docs.length === 0 ? (
        <div className='py-6 text-center text-xs text-slate-500'>Aucun document ni audio.</div>
      ) : (
        <div className='space-y-1'>
          {docs.map((m) => (
            <a key={m.id} href={m.attachment_url} target='_blank' rel='noreferrer' className='flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-800 text-sm'>
              <FileText className='w-5 h-5 text-slate-300 flex-shrink-0' />
              <span className='truncate'>{m.attachment_type === 'audio' ? 'Message vocal' : 'Document'} · {new Date(m.created_at).toLocaleDateString('fr-FR')}</span>
            </a>
          ))}
        </div>
      ))}
    </Sheet>
  );
}
