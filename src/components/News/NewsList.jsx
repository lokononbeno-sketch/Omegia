import { useState } from 'react';
import { Newspaper } from 'lucide-react';
import NewsCard from './NewsCard';
import { NEWS_CATS } from '../../lib/news';

// Onglet « Actualités » du fil : catégories + cartes.
export default function NewsList({ news, loading }) {
  const [cat, setCat] = useState('all');
  const list = (cat === 'all' ? news : news.filter((n) => n.category === cat)).slice(0, 40);
  return (
    <div className='space-y-4'>
      <div className='flex items-center gap-2 overflow-x-auto pb-1 text-xs'>
        {NEWS_CATS.map(([id, label]) => (
          <button key={id} type='button' onClick={() => setCat(id)} className={`px-3 py-1.5 rounded-full font-semibold whitespace-nowrap border ${cat === id ? 'bg-cyan-600 border-cyan-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>{label}</button>
        ))}
      </div>
      {loading ? (
        <div className='text-center text-xs text-slate-500 py-10'>Chargement…</div>
      ) : list.length === 0 ? (
        <div className='text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 p-6'>
          <Newspaper className='w-10 h-10 text-slate-600 mx-auto mb-2' />
          <p className='text-sm text-slate-400'>Pas encore d’actualité dans cette catégorie.</p>
        </div>
      ) : (
        list.map((n) => <NewsCard key={n.id} item={n} />)
      )}
    </div>
  );
}
