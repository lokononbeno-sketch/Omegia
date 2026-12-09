import { useCallback, useEffect, useState } from 'react';
import { Megaphone, Pause, Play, Plus, Trash2 } from 'lucide-react';
import supabase from '../../lib/supabase';
import { uploadMedia } from '../../lib/utils';

const inputCls = 'w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500';

// Espace Pubs : gère tes annonces (actives ou en pause).
export default function AdsPage({ currentUser }) {
  const me = currentUser?.id;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', link_url: '' });
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.from('ads').select('*').eq('owner_id', me).order('created_at', { ascending: false });
    setItems(data || []);
    setLoading(false);
  }, [me]);

  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setErr('Indique un titre.'); return; }
    setBusy(true);
    setErr('');
    try {
      let link = form.link_url.trim();
      if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
      const image_url = image ? await uploadMedia(image, 'ads', me) : null;
      const { error } = await supabase.from('ads').insert({ title: form.title.trim(), body: form.body.trim() || null, link_url: link || null, image_url });
      if (error) throw error;
      setForm({ title: '', body: '', link_url: '' });
      setImage(null);
      setCreating(false);
      load();
    } catch (ex) {
      setErr('Création impossible : ' + (ex.message || ex));
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (ad) => {
    await supabase.from('ads').update({ status: ad.status === 'active' ? 'paused' : 'active' }).eq('id', ad.id);
    load();
  };

  const remove = async (ad) => {
    if (!window.confirm('Supprimer cette annonce ?')) return;
    await supabase.from('ads').delete().eq('id', ad.id);
    load();
  };

  return (
    <div className='max-w-xl mx-auto space-y-4 text-slate-100'>
      <h2 className='flex items-center gap-2 text-lg font-extrabold text-white'><Megaphone className='w-5 h-5 text-purple-400' />Espace Pubs</h2>
      {err && <div className='p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300'>{err}</div>}

      {creating ? (
        <form onSubmit={create} className='bg-slate-900 border border-purple-500/30 rounded-2xl p-3 space-y-2'>
          <input className={inputCls} placeholder='Titre de l’annonce' value={form.title} onChange={set('title')} maxLength={80} />
          <textarea className={inputCls + ' resize-none'} rows={2} placeholder='Texte (facultatif)' value={form.body} onChange={set('body')} maxLength={500} />
          <input className={inputCls} placeholder='Lien (facultatif)' value={form.link_url} onChange={set('link_url')} />
          <label className='block text-xs text-slate-400'>Image (facultatif)<input type='file' accept='image/*' className='block mt-1 text-xs' onChange={(e) => setImage(e.target.files?.[0] || null)} /></label>
          <div className='flex gap-2'>
            <button type='submit' disabled={busy} className='flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-60 text-white text-sm font-bold'>{busy ? 'Création…' : 'Créer'}</button>
            <button type='button' onClick={() => setCreating(false)} className='px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm'>Annuler</button>
          </div>
        </form>
      ) : (
        <button type='button' onClick={() => setCreating(true)} className='w-full py-2.5 rounded-xl border border-dashed border-purple-500/50 text-purple-300 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-purple-950/30'><Plus className='w-4 h-4' />Créer une annonce</button>
      )}

      {loading ? (
        <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div>
      ) : items.length === 0 ? (
        <div className='text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 text-xs text-slate-500'>Tu n’as aucune annonce.</div>
      ) : (
        <div className='space-y-3'>
          {items.map((ad) => (
            <div key={ad.id} className='bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden'>
              {ad.image_url && <img src={ad.image_url} alt='' className='w-full max-h-52 object-cover' loading='lazy' />}
              <div className='p-3'>
                <div className='flex items-start justify-between gap-2'>
                  <h3 className='font-bold text-white break-words'>{ad.title}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${ad.status === 'active' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-300'}`}>{ad.status === 'active' ? 'Active' : 'En pause'}</span>
                </div>
                {ad.body && <p className='mt-1 text-sm text-slate-300 break-words'>{ad.body}</p>}
                {ad.link_url && <a href={ad.link_url} target='_blank' rel='noreferrer' className='block mt-1 text-xs text-cyan-300 truncate'>{ad.link_url}</a>}
                <div className='mt-3 flex gap-2'>
                  <button type='button' onClick={() => toggle(ad)} className='flex-1 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5'>{ad.status === 'active' ? <><Pause className='w-3.5 h-3.5' />Mettre en pause</> : <><Play className='w-3.5 h-3.5' />Activer</>}</button>
                  <button type='button' onClick={() => remove(ad)} className='px-3 py-2 rounded-xl bg-slate-800 text-red-300' title='Supprimer'><Trash2 className='w-4 h-4' /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
