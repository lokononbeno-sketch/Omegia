import { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Trash2, Upload, X } from 'lucide-react';
import supabase from '../../lib/supabase';
import { fullName, uploadMedia } from '../../lib/utils';
import { LIBRARY, libUrl, startLibrary } from '../../lib/sounds';

const field = 'w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500';

// Choix d'un son : bibliothèque OMEGIA (libre de droits) ou sons publiés par la communauté.
export default function SoundPicker({ me, onClose, onPick }) {
  const [tab, setTab] = useState('lib');
  const [rows, setRows] = useState(null);
  const [names, setNames] = useState({});
  const [playing, setPlaying] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const handle = useRef(null);

  const stop = () => {
    if (handle.current) { handle.current.stop(); handle.current = null; }
    setPlaying('');
  };
  useEffect(() => () => { if (handle.current) handle.current.stop(); }, []);

  const load = async () => {
    const { data } = await supabase.from('omegia_sounds').select('*').order('created_at', { ascending: false }).limit(60);
    const list = data || [];
    setRows(list);
    const ids = [...new Set(list.map((s) => s.author_id))];
    if (ids.length) {
      const { data: ps } = await supabase.from('profiles').select('*').in('id', ids);
      const m = {};
      (ps || []).forEach((p) => { m[p.id] = fullName(p); });
      setNames(m);
    }
  };
  useEffect(() => { if (tab === 'com' && rows === null) load(); }, [tab]);

  const preview = (id, kind, src) => {
    if (playing === id) { stop(); return; }
    stop();
    if (kind === 'lib') {
      handle.current = startLibrary(src);
    } else {
      const a = new Audio(src);
      a.loop = true;
      a.play().catch(() => {});
      handle.current = { stop() { a.pause(); } };
    }
    setPlaying(id);
  };

  const use = (url, t) => { stop(); onPick({ url, title: t }); };

  const publish = async () => {
    if (!file || title.trim().length < 2 || busy) return;
    if (file.size > 10 * 1024 * 1024) { setMsg('Fichier trop lourd (10 Mo maximum).'); return; }
    setBusy(true);
    setMsg('');
    try {
      const url = await uploadMedia(file, 'sounds', me);
      const { error } = await supabase.from('omegia_sounds').insert({ title: title.trim(), audio_url: url });
      if (error) throw error;
      setTitle('');
      setFile(null);
      setMsg('Ton son est publié ✅ Tout le monde peut l’utiliser.');
      await load();
    } catch (e) {
      setMsg('Publication impossible : ' + (e.message || e));
    } finally { setBusy(false); }
  };

  const remove = async (id) => {
    if (!window.confirm('Supprimer ce son ?')) return;
    await supabase.from('omegia_sounds').delete().eq('id', id);
    load();
  };

  const Row = ({ id, kind, src, label, sub, onUse, extra }) => (
    <div className='flex items-center gap-3 px-4 py-3'>
      <button type='button' onClick={() => preview(id, kind, src)} className='w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center flex-shrink-0' aria-label='Écouter'>
        {playing === id ? <Pause className='w-4 h-4' /> : <Play className='w-4 h-4' />}
      </button>
      <div className='flex-1 min-w-0'>
        <div className='text-[15px] text-white truncate'>{label}</div>
        {sub && <div className='text-[11px] text-slate-500 truncate'>{sub}</div>}
      </div>
      {extra}
      <button type='button' onClick={onUse} className='px-3 py-1.5 rounded-lg bg-white text-black text-xs font-bold'>Utiliser</button>
    </div>
  );

  return (
    <div className='fixed inset-0 z-[95] bg-black/60 flex items-end' onClick={() => { stop(); onClose(); }}>
      <div className='w-full max-h-[85vh] overflow-y-auto bg-slate-900 text-white rounded-t-3xl pb-6' onClick={(e) => e.stopPropagation()}>
        <div className='flex items-center justify-between px-4 h-14'>
          <div className='flex items-center gap-2 font-bold'><Music className='w-5 h-5 text-purple-300' />Ajouter un son</div>
          <button type='button' onClick={() => { stop(); onClose(); }} aria-label='Fermer'><X className='w-6 h-6' /></button>
        </div>
        <div className='flex gap-2 px-4 pb-3'>
          {[['lib', 'Bibliothèque'], ['com', 'Communauté']].map(([k, l]) => (
            <button key={k} type='button' onClick={() => { stop(); setTab(k); }} className={'px-4 py-1.5 rounded-full text-sm font-semibold ' + (tab === k ? 'bg-purple-600' : 'bg-slate-800 text-slate-300')}>{l}</button>
          ))}
        </div>

        {tab === 'lib' && (
          <div>
            <p className='px-4 pb-2 text-xs text-slate-400'>Des ambiances africaines créées pour OMEGIA, libres de droits : tu peux les utiliser sans risque.</p>
            <div className='divide-y divide-slate-800'>
              {LIBRARY.map((s) => <Row key={s.key} id={'lib:' + s.key} kind='lib' src={s.key} label={s.title} sub='OMEGIA · libre de droits' onUse={() => use(libUrl(s.key), s.title)} />)}
            </div>
          </div>
        )}

        {tab === 'com' && (
          <div>
            <div className='mx-4 mb-3 rounded-2xl border border-slate-800 bg-slate-950 p-3 space-y-2'>
              <div className='text-sm font-semibold'>Publier ton propre son</div>
              <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} placeholder='Titre du son' className={field} />
              <label className='flex items-center gap-2 text-xs text-slate-300 cursor-pointer'>
                <Upload className='w-4 h-4' />{file ? file.name : 'Choisir un fichier audio (10 Mo max)'}
                <input type='file' accept='audio/*' className='hidden' onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) setFile(f); }} />
              </label>
              <p className='text-[11px] text-slate-500'>Publie uniquement un son que tu as créé ou que tu as le droit de partager.</p>
              {msg && <div className='text-xs text-cyan-300'>{msg}</div>}
              <button type='button' onClick={publish} disabled={busy || !file || title.trim().length < 2} className='w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-40 text-sm font-bold'>{busy ? 'Envoi…' : 'Publier'}</button>
            </div>
            {rows === null ? <div className='text-center text-xs text-slate-500 py-6'>Chargement…</div> : rows.length === 0 ? <div className='px-4 py-6 text-center text-sm text-slate-400'>Aucun son pour le moment. Sois le premier !</div> : (
              <div className='divide-y divide-slate-800'>
                {rows.map((s) => (
                  <Row key={s.id} id={s.id} kind='url' src={s.audio_url} label={s.title} sub={names[s.author_id] || ''} onUse={() => use(s.audio_url, s.title)}
                    extra={s.author_id === me ? <button type='button' onClick={() => remove(s.id)} aria-label='Supprimer' className='p-1.5 text-red-300'><Trash2 className='w-4 h-4' /></button> : null} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
