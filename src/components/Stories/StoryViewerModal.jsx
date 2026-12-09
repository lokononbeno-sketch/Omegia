import { useEffect, useState } from 'react';
import { X, Send, Crown, Pause, Play } from 'lucide-react';
import { avatarUrl, fullName, timeAgo } from '../../lib/utils';
import { markSeen } from './StoriesBar';

export default function StoryViewerModal({ group, onClose, onReply }) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reply, setReply] = useState('');
  const story = group?.items?.[index];

  useEffect(() => {
    setProgress(0);
    if (story) markSeen([story.id]);
  }, [index, story?.id]);

  useEffect(() => {
    if (!story || paused || story.media_type === 'video') return undefined;
    const t = setInterval(() => setProgress((p) => p + 2), 100);
    return () => clearInterval(t);
  }, [story?.id, paused]);

  useEffect(() => {
    if (progress < 100) return;
    if (index < group.items.length - 1) setIndex(index + 1);
    else onClose();
  }, [progress]);

  if (!story) return null;

  const send = (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    onReply && onReply(story, reply.trim());
    setReply('');
    onClose();
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-lg animate-fade-in'>
      <div className='relative w-full max-w-sm h-[85vh] bg-slate-900 border border-purple-500/40 rounded-3xl overflow-hidden shadow-2xl flex flex-col'>
        <div className='absolute top-3 inset-x-3 z-30 flex items-center space-x-1'>
          {group.items.map((it, i) => (
            <div key={it.id} className='flex-1 h-1 bg-slate-700/60 rounded-full overflow-hidden'>
              <div className='h-full bg-gradient-to-r from-purple-400 to-cyan-400' style={{ width: i < index ? '100%' : i === index ? `${Math.min(progress, 100)}%` : '0%' }} />
            </div>
          ))}
        </div>

        <div className='absolute top-6 inset-x-3 z-30 flex items-center justify-between'>
          <div className='flex items-center space-x-2 bg-slate-950/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-800'>
            <img src={avatarUrl(group.author)} alt='' className='w-8 h-8 rounded-full object-cover ring-2 ring-purple-500' />
            <div>
              <div className='font-bold text-xs text-white flex items-center gap-1'>
                {fullName(group.author)}
                {group.author?.is_admin && <Crown className='w-3 h-3 text-amber-400 fill-amber-400' />}
              </div>
              <div className='text-[10px] text-slate-400'>{timeAgo(story.created_at)}</div>
            </div>
          </div>
          <div className='flex items-center space-x-2'>
            <button type='button' onClick={() => setPaused(!paused)} className='p-2 rounded-full bg-slate-950/60 text-white'>
              {paused ? <Play className='w-4 h-4' /> : <Pause className='w-4 h-4' />}
            </button>
            <button type='button' onClick={onClose} className='p-2 rounded-full bg-slate-950/60 text-white'>
              <X className='w-4 h-4' />
            </button>
          </div>
        </div>

        <div className='flex-1 relative flex items-center justify-center overflow-hidden bg-slate-950' onClick={() => index < group.items.length - 1 && setIndex(index + 1)}>
          {story.media_url && story.media_type === 'video' ? (
            <video src={story.media_url} autoPlay playsInline controls className='w-full h-full object-contain' onEnded={() => (index < group.items.length - 1 ? setIndex(index + 1) : onClose())} />
          ) : story.media_url ? (
            <img src={story.media_url} alt='' className='w-full h-full object-cover' />
          ) : (
            <div className='w-full h-full bg-gradient-to-br from-purple-900 via-indigo-950 to-slate-950 p-8 flex items-center justify-center text-center'>
              <h2 className='text-xl font-extrabold text-white leading-relaxed break-words'>{story.body}</h2>
            </div>
          )}
          {story.media_url && story.body && (
            <div className='absolute bottom-6 inset-x-4 bg-slate-950/70 backdrop-blur-md p-3 rounded-2xl border border-purple-500/30 text-xs text-white text-center'>{story.body}</div>
          )}
        </div>

        <div className='p-3 bg-slate-950/90 border-t border-slate-800 z-30'>
          <form onSubmit={send} className='flex items-center space-x-2'>
            <input type='text' placeholder='Répondre en message privé…' value={reply} onChange={(e) => setReply(e.target.value)} onFocus={() => setPaused(true)} className='flex-1 bg-slate-900 border border-slate-800 rounded-full py-2 px-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500' />
            <button type='submit' className='p-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full'>
              <Send className='w-4 h-4' />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
