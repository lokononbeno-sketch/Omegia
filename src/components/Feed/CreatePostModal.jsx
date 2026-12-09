import { useMemo, useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import supabase from '../../lib/supabase';
import { avatarUrl, mediaKind, uploadMedia } from '../../lib/utils';

export default function CreatePostModal({ isOpen, onClose, onCreated, currentUser }) {
  const [body, setBody] = useState('');
  const [file, setFile] = useState(null);
  const [visibility, setVisibility] = useState('public');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  if (!isOpen) return null;

  const submit = async (e) => {
    e.preventDefault();
    if (!body.trim() && !file) return;
    setBusy(true);
    setError('');
    try {
      let media_url = null;
      let media_type = null;
      if (file) {
        const kind = mediaKind(file);
        if (kind !== 'image' && kind !== 'video') throw new Error('Choisis une photo ou une vidéo.');
        media_url = await uploadMedia(file, 'posts', currentUser.id);
        media_type = kind;
      }
      const { error: err } = await supabase.from('posts').insert({ body: body.trim(), media_url, media_type, visibility });
      if (err) throw err;
      setBody('');
      setFile(null);
      onCreated && onCreated();
      onClose();
    } catch (ex) {
      setError(ex.message || 'Publication impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in text-slate-100' onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className='w-full max-w-lg bg-slate-900 border border-purple-500/40 rounded-3xl p-5 shadow-2xl space-y-3'>
        <div className='flex items-center justify-between'>
          <h3 className='font-extrabold text-base text-white'>Créer une publication</h3>
          <button type='button' onClick={onClose} className='p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white'>
            <X className='w-5 h-5' />
          </button>
        </div>
        <div className='flex items-start space-x-3'>
          <img src={avatarUrl(currentUser)} alt='' className='w-10 h-10 rounded-full object-cover' />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={5000} rows={4} placeholder='Quoi de neuf ?' className='flex-1 bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 resize-none' />
        </div>
        {preview && (
          <div className='relative'>
            {file.type.startsWith('video/') ? <video src={preview} className='w-full max-h-60 rounded-xl' controls /> : <img src={preview} alt='' className='w-full max-h-60 object-cover rounded-xl' />}
            <button type='button' onClick={() => setFile(null)} className='absolute top-2 right-2 p-1 rounded-full bg-slate-950/80 text-white'>
              <X className='w-4 h-4' />
            </button>
          </div>
        )}
        {error && <div className='p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300'>{error}</div>}
        <div className='flex items-center justify-between gap-2'>
          <div className='flex items-center gap-2'>
            <label className='flex items-center space-x-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold text-slate-200 cursor-pointer'>
              <ImageIcon className='w-4 h-4 text-cyan-400' />
              <span>Photo / vidéo</span>
              <input type='file' accept='image/*,video/*' className='hidden' onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </label>
            <select value={visibility} onChange={(e) => setVisibility(e.target.value)} className='bg-slate-800 text-xs text-slate-200 rounded-xl px-2 py-2 border-0'>
              <option value='public'>🌐 Public</option>
              <option value='friends'>👥 Amis</option>
            </select>
          </div>
          <button type='submit' disabled={busy || (!body.trim() && !file)} className='px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-50 text-white font-bold rounded-xl text-xs'>
            {busy ? 'Envoi…' : 'Publier'}
          </button>
        </div>
      </form>
    </div>
  );
}
