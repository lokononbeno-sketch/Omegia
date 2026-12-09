import { useEffect, useState } from 'react';
import { Plus, Crown, Rss, Sparkles } from 'lucide-react';
import PostCard from './PostCard';
import CreatePostModal from './CreatePostModal';
import StoriesBar from '../Stories/StoriesBar';
import NewsCard from '../News/NewsCard';
import NewsList from '../News/NewsList';
import { useNews } from '../../lib/news';
import { avatarUrl } from '../../lib/utils';

export default function Feed({ currentUser, posts, loading, stories, onChanged, onCreateStory, onOpenStory, onOpenProfile, openComposer = false, onComposerOpened }) {
  const [filter, setFilter] = useState('all'); // all | news | team | media
  const [open, setOpen] = useState(false);
  const { news, loading: newsLoading } = useNews();
  useEffect(() => { if (openComposer) { setOpen(true); onComposerOpened?.(); } }, [openComposer, onComposerOpened]);

  const filtered = posts.filter((p) => {
    if (filter === 'team') return p.author?.is_admin;
    if (filter === 'media') return !!p.media_url;
    return true;
  });

  const chip = (id, label, extra = '') => (
    <button
      type='button'
      onClick={() => setFilter(id)}
      className={`px-3.5 py-1.5 rounded-full font-semibold whitespace-nowrap transition-all ${filter === id ? 'bg-purple-600 text-white shadow-md' : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'} ${extra}`}
    >
      {label}
    </button>
  );

  // Dans « Tout le fil » : une actualité s'intercale après chaque groupe de 3 publications.
  const mixed = [];
  let n = 0;
  filtered.forEach((post, i) => {
    mixed.push(<PostCard key={post.id} post={post} currentUser={currentUser} onChanged={onChanged} onOpenProfile={onOpenProfile} />);
    if (filter === 'all' && (i + 1) % 3 === 0 && news[n]) { mixed.push(<NewsCard key={'news-' + news[n].id} item={news[n]} />); n += 1; }
  });
  if (filter === 'all' && filtered.length < 3) news.slice(0, 5).forEach((it) => mixed.push(<NewsCard key={'news-' + it.id} item={it} />));

  return (
    <div className='max-w-2xl mx-auto space-y-5 pb-16'>
      <StoriesBar stories={stories} currentUser={currentUser} onCreateStory={onCreateStory} onOpenStory={onOpenStory} />

      <div className='bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex items-center space-x-3'>
        <img src={avatarUrl(currentUser)} alt='' className='w-10 h-10 rounded-full object-cover ring-2 ring-purple-500/50' />
        <button type='button' onClick={() => setOpen(true)} className='flex-1 text-left bg-slate-950 border border-slate-800 hover:border-purple-500/50 rounded-full py-2.5 px-4 text-xs text-slate-400 hover:text-slate-200 transition-all flex items-center justify-between'>
          <span>Quoi de neuf ?</span>
          <Sparkles className='w-4 h-4 text-purple-400' />
        </button>
      </div>

      <div className='flex items-center space-x-2 overflow-x-auto pb-1 text-xs scrollbar-none'>
        {chip('all', 'Fil d’Actualités')}
        {chip('news', '📰 Actualités')}
        {chip('team', '👑 Annonces Admin')}
        {chip('media', '🖼️ Photos')}
      </div>

      {filter === 'news' ? (
        <NewsList news={news} loading={newsLoading} />
      ) : (
        <div className='space-y-4'>
          {loading ? (
            <div className='text-center text-xs text-slate-500 py-10'>Chargement…</div>
          ) : mixed.length > 0 ? (
            mixed
          ) : (
            <div className='text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 p-6'>
              <Rss className='w-10 h-10 text-slate-600 mx-auto mb-2' />
              <h4 className='text-sm font-semibold text-slate-300'>Aucune publication ici pour le moment</h4>
              <p className='text-xs text-slate-500 mt-1'>Sois le premier à publier sur OMEGIA !</p>
            </div>
          )}
        </div>
      )}

      <CreatePostModal isOpen={open} onClose={() => setOpen(false)} onCreated={onChanged} currentUser={currentUser} />
    </div>
  );
}
