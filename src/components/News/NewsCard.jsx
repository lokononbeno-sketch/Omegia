import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { timeAgo } from '../../lib/utils';
import { catLabel } from '../../lib/news';

// Carte d'actualité : titre, début du texte, image et lien vers le site du média (on ne recopie pas l'article).
export default function NewsCard({ item }) {
  const [imgOk, setImgOk] = useState(true);
  return (
    <article className='bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden'>
      {item.image_url && imgOk && <img src={item.image_url} alt='' loading='lazy' onError={() => setImgOk(false)} className='w-full max-h-56 object-cover bg-slate-800' />}
      <div className='p-3.5'>
        <div className='flex items-center gap-2 text-[11px] text-slate-400'>
          <span className='px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 font-bold flex-shrink-0'>{catLabel(item.category)}</span>
          <span className='truncate'>{item.source}</span>
          <span>·</span>
          <span className='flex-shrink-0'>{timeAgo(item.published_at)}</span>
        </div>
        <h3 className='mt-1.5 text-[15px] font-bold text-white leading-snug'>{item.title}</h3>
        {item.summary && <p className='mt-1 text-sm text-slate-300 line-clamp-3'>{item.summary}</p>}
        <a href={item.url} target='_blank' rel='noreferrer' className='mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300'>
          Lire sur {item.source}<ExternalLink className='w-3.5 h-3.5' />
        </a>
      </div>
    </article>
  );
}
