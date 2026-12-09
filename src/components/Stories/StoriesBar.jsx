import { Plus, Crown } from 'lucide-react';
import { avatarUrl, fullName } from '../../lib/utils';

export const seenStories = () => {
  try { return JSON.parse(localStorage.getItem('om_seen_stories') || '[]'); } catch (e) { return []; }
};
export const markSeen = (ids) => {
  try {
    const all = Array.from(new Set([...seenStories(), ...ids])).slice(-300);
    localStorage.setItem('om_seen_stories', JSON.stringify(all));
  } catch (e) { /* stockage indisponible */ }
};

export function groupStories(stories) {
  const map = {};
  for (const s of stories) {
    if (!map[s.author_id]) map[s.author_id] = { author_id: s.author_id, author: s.author, items: [] };
    map[s.author_id].items.push(s);
  }
  return Object.values(map).map((g) => ({ ...g, items: g.items.sort((a, b) => new Date(a.created_at) - new Date(b.created_at)) }));
}

export default function StoriesBar({ stories, currentUser, onCreateStory, onOpenStory }) {
  const groups = groupStories(stories || []);
  const seen = seenStories();

  return (
    <div className='bg-slate-900 border border-slate-800 rounded-2xl p-3 shadow-xl overflow-hidden'>
      <div className='flex items-center space-x-3 overflow-x-auto pb-1 scrollbar-none'>
        <div onClick={onCreateStory} className='relative flex-shrink-0 w-24 h-36 rounded-xl overflow-hidden cursor-pointer border border-purple-500/40 bg-slate-950'>
          <img src={avatarUrl(currentUser)} alt='' className='w-full h-24 object-cover' />
          <div className='absolute inset-x-0 bottom-0 h-16 bg-slate-900 p-1 text-center flex flex-col items-center justify-end'>
            <div className='absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 bg-purple-600 rounded-full border-2 border-slate-900 flex items-center justify-center text-white shadow-lg'>
              <Plus className='w-4 h-4' />
            </div>
            <span className='text-[10px] font-bold text-slate-200'>Ajouter une story</span>
          </div>
        </div>

        {groups.map((g) => {
          const last = g.items[g.items.length - 1];
          const viewed = g.items.every((i) => seen.includes(i.id));
          return (
            <div key={g.author_id} onClick={() => onOpenStory && onOpenStory(g)} className='relative flex-shrink-0 w-24 h-36 rounded-xl overflow-hidden cursor-pointer shadow-md border border-slate-800'>
              {last.media_url && last.media_type === 'image' ? (
                <img src={last.media_url} alt='' className='w-full h-full object-cover' loading='lazy' />
              ) : (
                <div className='w-full h-full bg-gradient-to-br from-purple-900 to-indigo-950 p-2 flex items-center justify-center text-center'>
                  <p className='text-[10px] font-semibold text-white line-clamp-4'>{last.body || '🎥'}</p>
                </div>
              )}
              <div className='absolute inset-0 bg-gradient-to-b from-slate-950/60 via-transparent to-slate-950/90' />
              <div className='absolute top-2 left-2'>
                <div className={`p-0.5 rounded-full ${viewed ? 'bg-slate-600' : 'bg-gradient-to-r from-purple-500 via-cyan-400 to-indigo-500'}`}>
                  <img src={avatarUrl(g.author)} alt='' className='w-7 h-7 rounded-full object-cover border border-slate-950' />
                </div>
              </div>
              {g.author?.is_admin && (
                <div className='absolute top-2 right-2'>
                  <Crown className='w-3.5 h-3.5 text-amber-400 fill-amber-400' />
                </div>
              )}
              <div className='absolute bottom-2 inset-x-2 text-[11px] font-semibold text-white truncate'>{fullName(g.author)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
