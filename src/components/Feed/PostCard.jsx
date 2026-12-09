import { useState } from 'react';
import { Heart, MessageSquare, Share2, Crown, ShieldCheck, Trash2, Check, Smile, Bookmark } from 'lucide-react';
import supabase from '../../lib/supabase';
import { avatarUrl, fullName, timeAgo } from '../../lib/utils';
import { toggleSaved, useSaved } from '../../lib/saved';

const REACTIONS = [
  { emoji: '👍', name: 'like', label: 'J’aime' },
  { emoji: '❤️', name: 'love', label: 'J’adore' },
  { emoji: '😂', name: 'haha', label: 'Rire' },
  { emoji: '😮', name: 'wow', label: 'Whaou' },
  { emoji: '😢', name: 'sad', label: 'Triste' },
  { emoji: '😡', name: 'angry', label: 'Colère' },
];

export default function PostCard({ post, currentUser, onChanged, onOpenProfile }) {
  const author = post.author || {};
  const me = currentUser?.id;
  const reactions = post.reactions || [];
  const mine = reactions.find((r) => r.user_id === me)?.reaction || null;
  const mineEmoji = REACTIONS.find((r) => r.name === mine)?.emoji;
  const [showPicker, setShowPicker] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [busy, setBusy] = useState(false);
  const saved = useSaved(post.id);
  const commentCount = comments ? comments.length : post.comments?.[0]?.count ?? 0;

  const react = async (name) => {
    if (busy || !me) return;
    setBusy(true);
    try {
      if (mine === name) await supabase.from('post_reactions').delete().eq('post_id', post.id).eq('user_id', me);
      else await supabase.from('post_reactions').upsert({ post_id: post.id, user_id: me, reaction: name }, { onConflict: 'post_id,user_id' });
      onChanged && onChanged();
    } finally {
      setBusy(false);
      setShowPicker(false);
    }
  };

  const loadComments = async () => {
    const { data } = await supabase
      .from('post_comments')
      .select('id, body, created_at, parent_id, author:profiles!author_id(*)')
      .eq('post_id', post.id)
      .order('created_at', { ascending: true });
    setComments(data || []);
  };

  const toggleComments = () => {
    const next = !showComments;
    setShowComments(next);
    if (next && comments === null) loadComments();
  };

  const addComment = async (e) => {
    e.preventDefault();
    const body = commentText.trim();
    if (!body) return;
    setCommentText('');
    const { error } = await supabase.from('post_comments').insert({ post_id: post.id, body, parent_id: replyTo ? replyTo.parent_id || replyTo.id : null });
    if (!error) { setReplyTo(null); loadComments(); }
  };

  const share = async () => {
    const text = `${fullName(author)} sur OMEGIA : ${post.body || ''}`.slice(0, 280);
    try {
      if (navigator.share) await navigator.share({ text });
      else if (navigator.clipboard) await navigator.clipboard.writeText(text);
    } catch (e) { /* partage annulé */ }
  };

  const remove = async () => {
    if (!window.confirm('Supprimer cette publication ?')) return;
    await supabase.from('posts').delete().eq('id', post.id);
    onChanged && onChanged();
  };

  return (
    <article className='bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl text-slate-100'>
      <div className='flex items-center justify-between mb-3'>
        <button type='button' onClick={() => onOpenProfile && onOpenProfile(author)} className='flex items-center space-x-3 text-left'>
          <img src={avatarUrl(author)} alt='' className='w-11 h-11 rounded-full object-cover ring-2 ring-purple-500/60' />
          <div>
            <div className='flex items-center space-x-1.5'>
              <span className='font-bold text-sm text-white'>{fullName(author)}</span>
              {author.is_admin && (
                <span className='inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40'>
                  <Crown className='w-3 h-3 text-amber-400 fill-amber-400' />
                  <span>Équipe</span>
                </span>
              )}
              {author.is_verified && !author.is_admin && <ShieldCheck className='w-4 h-4 text-cyan-400' />}
            </div>
            <div className='text-xs text-slate-400'>
              {author.username ? `@${author.username} • ` : ''}
              {timeAgo(post.created_at)}
              {post.visibility === 'friends' ? ' • Amis' : ''}
            </div>
          </div>
        </button>
        {post.author_id === me && (
          <button type='button' onClick={remove} className='text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-800' title='Supprimer'>
            <Trash2 className='w-4 h-4' />
          </button>
        )}
      </div>

      <div className='space-y-3 mb-4'>
        {post.body && <p className='text-sm text-slate-200 leading-relaxed whitespace-pre-line break-words'>{post.body}</p>}
        {post.media_url && post.media_type === 'video' && (
          <video src={post.media_url} controls playsInline className='w-full max-h-96 rounded-xl border border-slate-800 bg-black' />
        )}
        {post.media_url && post.media_type !== 'video' && (
          <div className='rounded-xl overflow-hidden border border-slate-800 max-h-96 bg-slate-950'>
            <img src={post.media_url} alt='' className='w-full h-full object-cover' loading='lazy' />
          </div>
        )}
      </div>

      <div className='flex items-center justify-between text-xs text-slate-400 border-b border-slate-800/80 pb-2 mb-2'>
        <span>{reactions.length > 0 ? `${reactions.length} réaction${reactions.length > 1 ? 's' : ''}` : 'Aucune réaction'}</span>
        <span>{commentCount} commentaire{commentCount > 1 ? 's' : ''}</span>
      </div>

      <div className='relative flex items-center justify-around text-xs font-semibold text-slate-400 pt-1'>
        <div className='flex items-center'>
          <button type='button' onClick={() => react(mine || 'like')} className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl transition-all ${mine ? 'text-red-400 font-bold bg-red-500/10' : 'hover:bg-slate-800 hover:text-white'}`}>
            {mineEmoji ? <span className='text-base leading-none'>{mineEmoji}</span> : <Heart className='w-4 h-4' />}
            <span>J’aime</span>
          </button>
          <button type='button' onClick={() => setShowPicker(!showPicker)} className='p-1.5 rounded-lg hover:bg-slate-800' title='Choisir une réaction'>
            <Smile className='w-4 h-4' />
          </button>
        </div>
        <button type='button' onClick={toggleComments} className='flex items-center space-x-1.5 px-3 py-1.5 rounded-xl hover:bg-slate-800 hover:text-white'>
          <MessageSquare className='w-4 h-4 text-purple-400' />
          <span>Commenter</span>
        </button>
        <button type='button' onClick={share} className='flex items-center space-x-1.5 px-3 py-1.5 rounded-xl hover:bg-slate-800 hover:text-white'>
          <Share2 className='w-4 h-4 text-cyan-400' />
          <span>Partager</span>
        </button>
        <button type='button' onClick={() => toggleSaved(post.id)} className='p-1.5 rounded-lg hover:bg-slate-800' title={saved ? 'Retirer des enregistrements' : 'Enregistrer'}>
          <Bookmark className={`w-4 h-4 ${saved ? 'fill-amber-400 text-amber-400' : ''}`} />
        </button>

        {showPicker && (
          <div className='absolute left-0 bottom-full mb-1 flex items-center space-x-1 bg-slate-950 border border-purple-500/40 p-2 rounded-full shadow-2xl z-20 animate-fade-in'>
            {REACTIONS.map((r) => (
              <button key={r.name} type='button' onClick={() => react(r.name)} className='text-lg p-1 hover:bg-slate-800 rounded-full' title={r.label}>
                {r.emoji}
              </button>
            ))}
          </div>
        )}
      </div>

      {showComments && (
        <div className='mt-4 pt-3 border-t border-slate-800/80 space-y-3'>
          {replyTo && (
            <div className='flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-800 text-[11px] text-slate-300'>
              <span>Réponse à {fullName(replyTo.author)}</span>
              <button type='button' onClick={() => { setReplyTo(null); setCommentText(''); }}>✕</button>
            </div>
          )}
          <form onSubmit={addComment} className='flex items-center space-x-2'>
            <img src={avatarUrl(currentUser)} alt='' className='w-7 h-7 rounded-full object-cover' />
            <input type='text' placeholder='Écris un commentaire…' value={commentText} onChange={(e) => setCommentText(e.target.value)} maxLength={3000} className='flex-1 bg-slate-950 border border-slate-800 rounded-full py-1.5 px-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500' />
            <button type='submit' className='p-1.5 bg-purple-600 text-white rounded-full hover:bg-purple-500'>
              <Check className='w-3.5 h-3.5' />
            </button>
          </form>
          <div className='space-y-2 max-h-56 overflow-y-auto'>
            {comments === null && <div className='text-xs text-slate-500'>Chargement…</div>}
            {comments && comments.length === 0 && <div className='text-xs text-slate-500'>Aucun commentaire pour le moment.</div>}
            {(comments || []).filter((c) => !c.parent_id).flatMap((c) => [c, ...(comments || []).filter((r) => r.parent_id === c.id)]).map((c) => (
              <div key={c.id} className={`flex items-start space-x-2 bg-slate-950/60 p-2 rounded-xl text-xs ${c.parent_id ? 'ml-8' : ''}`}>
                <img src={avatarUrl(c.author)} alt='' className='w-6 h-6 rounded-full object-cover flex-shrink-0' />
                <div className='min-w-0'>
                  <div className='font-semibold text-slate-200'>{fullName(c.author)} <span className='font-normal text-slate-500'>• {timeAgo(c.created_at)}</span></div>
                  <div className='text-slate-300 break-words'>{c.body}</div>
                  <button type='button' onClick={() => { setReplyTo(c); setCommentText('@' + fullName(c.author) + ' '); }} className='mt-0.5 text-[11px] font-semibold text-purple-300'>Répondre</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
