import { useMemo, useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import supabase from '../../lib/supabase';
import { mediaKind, uploadMedia } from '../../lib/utils';

export default function CreateStoryModal({ isOpen, onClose, onCreated, currentUser }) {
  const [body, setBody] = useState('');
  const [file, setFile] = useState(null);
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
      let media_type = 'text';
      if (file) {
        const kind = mediaKind(file);
        if (kind !== 'image' && kind !== 'video') throw new Error('Choisis une photo ou une vidéo.');
        media_url = await uploadMedia(file, 'stories', currentUser.id);
        media_type = kind;
      }
      const { error: err } = await supabase.from('stories').insert({ body: body.trim(), media_url, media_type });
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
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className='w-full max-w-md bg-slate-900 border border-purple-500/40 rounded-3xl p-5 shadow-2xl space-y-3'>
        <div className='flex items-center justify-between'>
          <h3 className='font-extrabold text-base text-white'>Ajouter une story (24 h)</h3>
          <button type='button' onClick={onClose} className='p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white'>
            <X className='w-5 h-5' />
          </button>
        </div>
        {preview && (
          <div className='relative'>
            {file.type.startsWith('video/') ? <video src={preview} className='w-full max-h-64 rounded-xl' controls /> : <img src={preview} alt='' className='w-full max-h-64 object-cover rounded-xl' />}
            <button type='button' onClick={() => setFile(null)} className='absolute top-2 right-2 p-1 rounded-full bg-slate-950/80 text-white'>
              <X className='w-4 h-4' />
            </button>
          </div>
        )}
        <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} rows={3} placeholder={file ? 'Ajoute un texte (facultatif)…' : 'Écris ta story…'} className='w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 resize-none' />
        {error && <div className='p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300'>{error}</div>}
        <div className='flex items-center justify-between'>
          <label className='flex items-center space-x-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold text-slate-200 cursor-pointer'>
            <ImageIcon className='w-4 h-4 text-cyan-400' />
            <span>Photo / vidéo</span>
            <input type='file' accept='image/*,video/*' className='hidden' onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </label>
          <button type='submit' disabled={busy || (!body.trim() && !file)} className='px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-50 text-white font-bold rounded-xl text-xs'>
            {busy ? 'Envoi…' : 'Publier'}
          </button>
        </div>
      </form>
    </div>
  );
}
