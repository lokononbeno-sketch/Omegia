import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Music, RotateCcw, Send, SwitchCamera, Timer, Volume2, VolumeX, X, Zap, ZapOff } from 'lucide-react';
import supabase from '../../lib/supabase';
import { fullName, mediaKind, uploadMedia } from '../../lib/utils';
import { CATEGORIES } from '../../lib/categories';
import { FILTERS, FILTER_LABELS } from '../../lib/reelFilters';
import SoundPicker from './SoundPicker';
import ReelSound from './ReelSound';

const MODES = [['v60', '60 s', 60], ['v15', '15 s', 15], ['photo', 'PHOTO', 0], ['text', 'TEXTE', 0]];
const pickMime = () => ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
const clock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const fieldCls = 'w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500';
const SWATCH = 'conic-gradient(#f43f5e, #f59e0b, #22c55e, #06b6d4, #6366f1, #f43f5e)';

// Bouton + : caméra façon TikTok (60 s, 15 s, photo, texte, filtres, flash, minuteur) ou vidéo de la galerie.
export default function ReelCreator({ me, parent, onClose, onPublished, onLive }) {
  const [stage, setStage] = useState('cam'); // cam | edit | photo
  const [mode, setMode] = useState('v60');
  const [facing, setFacing] = useState('user');
  const [filter, setFilter] = useState('');
  const [rec, setRec] = useState(false);
  const [secs, setSecs] = useState(0);
  const [camErr, setCamErr] = useState('');
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState('');
  const [sound, setSound] = useState(false);
  const [caption, setCaption] = useState('');
  const [overlay, setOverlay] = useState('');
  const [cat, setCat] = useState('astuces');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [torch, setTorch] = useState(false);
  const [timerOn, setTimerOn] = useState(false);
  const [count, setCount] = useState(0);
  const [notice, setNotice] = useState('');
  const [statusText, setStatusText] = useState('');
  const [draftRows, setDraftRows] = useState([]);
  const [activeDraftId, setActiveDraftId] = useState(null);
  const [overlayColor, setOverlayColor] = useState('#ffffff');
  const [overlayFont, setOverlayFont] = useState('sans-serif');
  const [overlayAnimation, setOverlayAnimation] = useState('');
  const [transition, setTransition] = useState('fade');
  const [musicFile, setMusicFile] = useState(null);
  const [musicUrl, setMusicUrl] = useState('');
  const [musicTitle, setMusicTitle] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const vid = useRef(null);
  const stream = useRef(null);
  const mr = useRef(null);
  const chunks = useRef([]);
  const timer = useRef(null);
  const cd = useRef(null);
  const t0 = useRef(0);
  const gallery = useRef(null);
  const maxSecs = (MODES.find((m) => m[0] === mode) || [0, 0, 60])[2] || 60;

  const say = (m) => { setNotice(m); setTimeout(() => setNotice(''), 2500); };

  const stopStream = () => {
    if (stream.current) stream.current.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };

  useEffect(() => {
    if (stage !== 'cam' || mode === 'text') return undefined;
    let dead = false;
    setCamErr('');
    setTorch(false);
    (async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('indisponible');
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1080 }, height: { ideal: 1920 } }, audio: true });
        if (dead) { s.getTracks().forEach((t) => t.stop()); return; }
        stream.current = s;
        if (vid.current) { vid.current.srcObject = s; vid.current.play().catch(() => {}); }
      } catch (e) {
        if (!dead) setCamErr('Autorise la caméra et le micro pour filmer, ou choisis une vidéo de ta galerie.');
      }
    })();
    return () => { dead = true; stopStream(); };
  }, [stage, facing, mode === 'text']);

  useEffect(() => () => { clearInterval(timer.current); clearInterval(cd.current); }, []);
  useEffect(() => { if (!me) return; supabase.from('omegia_reel_drafts').select('*').eq('user_id', me).order('updated_at', { ascending: false }).limit(20).then(({ data }) => setDraftRows(data || [])); }, [me]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const take = (f) => {
    if (!f) return;
    if (mediaKind(f) !== 'video') { setErr('Choisis un fichier vidéo.'); return; }
    if (f.size > 200 * 1024 * 1024) { setErr('Vidéo trop lourde (200 Mo maximum).'); return; }
    setErr('');
    setFile(f);
    setActiveDraftId(null);
    setUrl(URL.createObjectURL(f));
    setStage('edit');
  };

  const stopRec = () => {
    clearInterval(timer.current);
    setRec(false);
    try { if (mr.current && mr.current.state !== 'inactive') mr.current.stop(); } catch (e) { /* déjà arrêté */ }
  };

  const startRec = () => {
    if (!stream.current || rec) return;
    chunks.current = [];
    const mime = pickMime();
    let m;
    try {
      m = new MediaRecorder(stream.current, mime ? { mimeType: mime } : undefined);
    } catch (e) {
      setCamErr('L’enregistrement n’est pas pris en charge ici : choisis une vidéo de ta galerie.');
      return;
    }
    m.ondataavailable = (e) => { if (e.data && e.data.size) chunks.current.push(e.data); };
    m.onstop = () => {
      const type = (m.mimeType || mime || 'video/webm').split(';')[0];
      const blob = new Blob(chunks.current, { type });
      if (!blob.size) { setErr('Enregistrement vide.'); return; }
      take(new File([blob], 'reel.' + (type.includes('mp4') ? 'mp4' : 'webm'), { type }));
    };
    mr.current = m;
    m.start(250);
    setRec(true);
    setSecs(0);
    t0.current = Date.now();
    timer.current = setInterval(() => {
      const s = Math.floor((Date.now() - t0.current) / 1000);
      setSecs(s);
      if (s >= maxSecs) stopRec();
    }, 250);
  };

  const countdown = () => {
    let n = 3;
    setCount(n);
    cd.current = setInterval(() => {
      n -= 1;
      if (n <= 0) { clearInterval(cd.current); setCount(0); startRec(); } else setCount(n);
    }, 1000);
  };

  const snap = () => {
    const v = vid.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext('2d');
    if (facing === 'user') { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
    ctx.filter = FILTERS[filter] || 'none';
    ctx.drawImage(v, 0, 0, c.width, c.height);
    c.toBlob((b) => {
      if (!b) return;
      const f = new File([b], 'photo.jpg', { type: 'image/jpeg' });
      setFile(f);
      setUrl(URL.createObjectURL(f));
      setStage('photo');
    }, 'image/jpeg', 0.92);
  };

  const shutter = () => {
    if (count) return;
    if (mode === 'photo') { snap(); return; }
    if (rec) { stopRec(); return; }
    if (timerOn) countdown(); else startRec();
  };

  const toggleTorch = async () => {
    const track = stream.current && stream.current.getVideoTracks()[0];
    try {
      await track.applyConstraints({ advanced: [{ torch: !torch }] });
      setTorch(!torch);
    } catch (e) {
      say('Flash indisponible sur cette caméra (essaie la caméra arrière).');
    }
  };

  const retake = () => { setFile(null); setUrl(''); setErr(''); setStage('cam'); };

  const saveDraft = async () => {
    if ((!file && !url) || busy) return;
    setBusy(true); setErr('');
    try {
      const video_url = file ? await uploadMedia(file, 'reel-drafts', me) : url;
      const audio_url = musicFile ? await uploadMedia(musicFile, 'reel-music', me) : musicUrl;
      const payload = { user_id: me, video_url, caption: caption.trim() || null, overlay_text: overlay.trim() || null, overlay_style: { color: overlayColor, fontFamily: overlayFont, animation: overlayAnimation }, transition, music_url: audio_url || null, filter: filter || null, category: cat, parent_reel_id: parent ? parent.id : null, updated_at: new Date().toISOString() };
      const result = activeDraftId ? await supabase.from('omegia_reel_drafts').update(payload).eq('id', activeDraftId) : await supabase.from('omegia_reel_drafts').insert(payload);
      if (result.error) throw result.error;
      const { data } = await supabase.from('omegia_reel_drafts').select('*').eq('user_id', me).order('updated_at', { ascending: false }).limit(20);
      setDraftRows(data || []); setErr('Brouillon enregistré dans ton compte OMEGIA.');
    } catch (e) { setErr('Enregistrement du brouillon impossible : ' + (e.message || e)); }
    finally { setBusy(false); }
  };

  const resumeDraft = (draft) => { const st = draft.overlay_style || {}; setActiveDraftId(draft.id); setFile(null); setUrl(draft.video_url); setCaption(draft.caption || ''); setOverlay(draft.overlay_text || ''); setOverlayColor(st.color || '#ffffff'); setOverlayFont(st.fontFamily || 'sans-serif'); setOverlayAnimation(st.animation || ''); setTransition(draft.transition || 'fade'); setMusicUrl(draft.music_url || ''); setMusicFile(null); setFilter(draft.filter || ''); setCat(draft.category || 'astuces'); setStage('edit'); };

  const joinChallenges = async (reelId, text) => {
    try {
      const tags = (text || '').match(/#[\p{L}\p{N}_]+/gu);
      if (!reelId || !tags) return;
      const low = tags.map((t) => t.toLowerCase());
      const now = new Date().toISOString();
      const { data } = await supabase.from('omegia_challenges').select('id,hashtag').eq('status', 'published').lte('starts_at', now).gte('ends_at', now);
      const hit = (data || []).filter((c) => low.includes(c.hashtag.toLowerCase()));
      if (hit.length) await supabase.from('omegia_challenge_entries').insert(hit.map((c) => ({ challenge_id: c.id, user_id: me, reel_id: reelId })));
    } catch (e) { /* l’inscription au défi est facultative */ }
  };

  const publish = async () => {
    if ((!file && !url) || busy) return;
    setBusy(true);
    setErr('');
    try {
      const link = file ? await uploadMedia(file, 'reels', me) : url;
      const audio_url = musicFile ? await uploadMedia(musicFile, 'reel-music', me) : musicUrl;
      const { data: newReel, error } = await supabase.from('reels').insert({ music_title: musicTitle || null, video_url: link, caption: caption.trim() || null, category: cat, filter: filter || null, overlay_text: overlay.trim() || null, overlay_style: { color: overlayColor, fontFamily: overlayFont, animation: overlayAnimation }, transition, music_url: audio_url || null, parent_reel_id: parent ? parent.id : null }).select('id').single();
      if (error) throw error;
      await joinChallenges(newReel && newReel.id, caption);
      if (activeDraftId) await supabase.from('omegia_reel_drafts').delete().eq('id', activeDraftId);
      onPublished && onPublished('reel');
    } catch (e) {
      setErr('Publication impossible : ' + (e.message || e));
    } finally {
      setBusy(false);
    }
  };

  const publishStatus = async (withPhoto) => {
    if (busy) return;
    setBusy(true);
    setErr('');
    try {
      let media_url = null;
      let media_type = 'text';
      if (withPhoto && file) { media_url = await uploadMedia(file, 'statuses', me); media_type = 'image'; }
      const { error } = await supabase.from('statuses').insert({ body: statusText.trim(), media_url, media_type });
      if (error) throw error;
      onPublished && onPublished('status');
    } catch (e) {
      setErr('Publication impossible : ' + (e.message || e));
    } finally {
      setBusy(false);
    }
  };

  const filterStrip = (
    <div className='flex gap-2 overflow-x-auto px-3 py-1' style={{ scrollbarWidth: 'none' }}>
      {FILTER_LABELS.map(([k, l]) => (
        <button key={k || 'none'} type='button' onClick={() => setFilter(k)} className={'flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold ' + (filter === k ? 'bg-white text-black' : 'bg-white/20 text-white')}>{l}</button>
      ))}
    </div>
  );

  if (stage === 'photo') {
    return (
      <div className='fixed inset-0 z-[90] bg-black text-white flex flex-col' style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className='flex items-center justify-between px-3 h-12'>
          <button type='button' onClick={retake} className='flex items-center gap-1 text-sm font-semibold'><RotateCcw className='w-4 h-4' />Refaire</button>
          <div className='text-sm font-bold'>Nouveau statut</div>
          <button type='button' onClick={onClose} aria-label='Fermer'><X className='w-6 h-6' /></button>
        </div>
        <div className='flex-1 flex items-center justify-center overflow-hidden'><img src={url} alt='' className='max-h-full max-w-full object-contain' /></div>
        <div className='p-4 space-y-2'>
          <input value={statusText} onChange={(e) => setStatusText(e.target.value)} maxLength={500} placeholder='Ajouter une légende…' className={fieldCls} />
          {err && <div className='text-xs text-red-300'>{err}</div>}
          <button type='button' onClick={() => publishStatus(true)} disabled={busy} className='w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 disabled:opacity-50 text-sm font-bold'>{busy ? 'Envoi…' : 'Publier en statut'}</button>
        </div>
      </div>
    );
  }

  if (stage === 'edit') {
    return (
      <div className='fixed inset-0 z-[90] bg-black text-white overflow-y-auto' style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className='flex items-center justify-between px-3 h-12'>
          <button type='button' onClick={retake} className='flex items-center gap-1 text-sm font-semibold'><RotateCcw className='w-4 h-4' />Refaire</button>
          <div className='text-sm font-bold'>{parent ? 'Duo avec @' + (parent.author?.username || fullName(parent.author)) : 'Nouvelle vidéo'}</div>
          <button type='button' onClick={onClose} aria-label='Fermer'><X className='w-6 h-6' /></button>
        </div>
        {pickerOpen && <SoundPicker me={me} onClose={() => setPickerOpen(false)} onPick={(s) => { setMusicFile(null); setMusicUrl(s.url); setMusicTitle(s.title); setPickerOpen(false); }} />}
        <div className='relative mx-auto bg-black' style={{ height: '46vh' }}>
          <video src={url} autoPlay loop playsInline muted={!sound} onClick={(e) => (e.currentTarget.paused ? e.currentTarget.play() : e.currentTarget.pause())} className='h-full w-full object-contain' style={{ filter: FILTERS[filter] || 'none' }} />
          {overlay && <div className={'absolute inset-x-6 top-1/3 text-center text-2xl font-extrabold break-words pointer-events-none ' + (overlayAnimation === 'pulse' ? 'animate-pulse' : overlayAnimation === 'bounce' ? 'animate-bounce' : '')} style={{ color: overlayColor, fontFamily: overlayFont, textShadow: '0 2px 8px rgba(0,0,0,.8)' }}>{overlay}</div>}
          {musicUrl && <ReelSound url={musicUrl} title={musicTitle} />}
          <button type='button' onClick={() => setSound((v) => !v)} className='absolute right-3 bottom-3 p-2 rounded-full bg-black/50' aria-label='Son'>{sound ? <Volume2 className='w-5 h-5' /> : <VolumeX className='w-5 h-5' />}</button>
        </div>
        <div className='py-2'>{filterStrip}</div>
        <div className='px-4 pb-6 space-y-2'>
          <input value={overlay} onChange={(e) => setOverlay(e.target.value)} maxLength={60} placeholder='Texte sur la vidéo (facultatif)' className={fieldCls} />
          <div className='grid grid-cols-2 gap-2'><select value={overlayFont} onChange={e=>setOverlayFont(e.target.value)} className={fieldCls}><option value='sans-serif'>Police moderne</option><option value='serif'>Police classique</option><option value='monospace'>Monospace</option><option value='cursive'>Manuscrite</option></select><select value={overlayColor} onChange={e=>setOverlayColor(e.target.value)} className={fieldCls}><option value='#ffffff'>Blanc</option><option value='#facc15'>Jaune</option><option value='#fb7185'>Rose</option><option value='#67e8f9'>Cyan</option><option value='#86efac'>Vert</option></select></div>
          <div className='grid grid-cols-2 gap-2'><select value={overlayAnimation} onChange={e=>setOverlayAnimation(e.target.value)} className={fieldCls}><option value=''>Texte fixe</option><option value='pulse'>Pulsation</option><option value='bounce'>Rebond</option></select><select value={transition} onChange={e=>setTransition(e.target.value)} className={fieldCls}><option value='fade'>Transition fondu</option><option value='slide'>Glissement</option><option value='zoom'>Zoom</option><option value='none'>Aucune</option></select></div>
          <button type='button' onClick={() => setPickerOpen(true)} className='w-full py-2.5 rounded-xl bg-slate-800 text-sm font-semibold'>🎵 {musicTitle || 'Choisir un son (bibliothèque ou communauté)'}</button>
          <label className='block rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300'>Ajouter une musique ou un son personnel<input type='file' accept='audio/*' className='mt-2 block w-full text-xs' onChange={e=>{const f=e.target.files?.[0];if(f){setMusicFile(f);setMusicUrl(URL.createObjectURL(f));setMusicTitle(f.name.replace(/\.[^.]+$/, '').slice(0, 40));}}}/></label>
          <input value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={300} placeholder='Légende et #hashtags (facultatif)' className={fieldCls} />
          <select value={cat} onChange={(e) => setCat(e.target.value)} className={fieldCls}>
            {CATEGORIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          {err && <div className='text-xs text-red-300'>{err}</div>}
          <button type='button' onClick={saveDraft} disabled={busy} className='w-full py-2.5 rounded-xl bg-slate-800 disabled:opacity-50 text-white text-sm font-semibold'>{busy ? 'Enregistrement…' : 'Enregistrer en brouillon'}</button>
          <button type='button' onClick={publish} disabled={busy} className='w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 disabled:opacity-50 text-white text-sm font-bold'>{busy ? 'Envoi en cours…' : 'Publier'}</button>
        </div>
      </div>
    );
  }

  const tool = (Icon, label, onClick, on) => (
    <button type='button' onClick={onClick} disabled={rec && label === 'Retourner'} className='flex flex-col items-center gap-0.5 disabled:opacity-40' style={{ textShadow: '0 1px 4px rgba(0,0,0,.7)' }}>
      <Icon className={'w-7 h-7 drop-shadow ' + (on ? 'text-amber-300' : '')} />
      <span className='text-[10px] font-semibold'>{label}</span>
    </button>
  );

  return (
    <div className='fixed inset-0 z-[90] bg-black text-white flex flex-col' style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      {pickerOpen && <SoundPicker me={me} onClose={() => setPickerOpen(false)} onPick={(s) => { setMusicFile(null); setMusicUrl(s.url); setMusicTitle(s.title); setPickerOpen(false); }} />}
      <input ref={gallery} type='file' accept='video/*' className='hidden' onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; take(f); }} />

      <div className='relative flex-1 mt-1 rounded-3xl overflow-hidden bg-neutral-900'>
        {mode === 'text' ? (
          <div className='absolute inset-0 flex items-center justify-center px-6' style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}>
            <textarea autoFocus value={statusText} onChange={(e) => setStatusText(e.target.value)} maxLength={500} rows={6} placeholder='Écris un statut' className='w-full bg-transparent text-center text-2xl font-semibold placeholder-white/60 focus:outline-none resize-none' />
          </div>
        ) : (
          <video ref={vid} muted playsInline autoPlay className='absolute inset-0 h-full w-full object-cover' style={{ filter: FILTERS[filter] || 'none', transform: facing === 'user' ? 'scaleX(-1)' : 'none' }} />
        )}

        <div className='absolute top-0 inset-x-0 flex items-center justify-between px-3 pt-3'>
          <button type='button' onClick={onClose} aria-label='Fermer' className='w-10 h-10 flex items-center justify-center'><X className='w-7 h-7 drop-shadow' /></button>
          {rec ? (
            <div className='px-3 py-1.5 rounded-full bg-rose-600 text-xs font-bold tabular-nums'>● {clock(secs)} / {clock(maxSecs)}</div>
          ) : (
            <button type='button' onClick={() => setPickerOpen(true)} className='flex items-center gap-2 px-4 py-2.5 rounded-full bg-black/45 text-[15px] font-bold'><Music className='w-4 h-4' />{musicTitle ? musicTitle.slice(0, 18) : parent ? 'Duo + son' : 'Ajouter un son'}</button>
          )}
          <span className='w-10' />
        </div>

        {mode !== 'text' && (
          <div className='absolute right-3 top-20 flex flex-col items-center gap-5'>
            {tool(SwitchCamera, 'Retourner', () => setFacing((f) => (f === 'user' ? 'environment' : 'user')))}
            {tool(torch ? Zap : ZapOff, 'Flash', toggleTorch, torch)}
            {tool(Timer, timerOn ? '3 s' : 'Minuteur', () => setTimerOn((v) => !v), timerOn)}
          </div>
        )}

        {count > 0 && <div className='absolute inset-0 flex items-center justify-center text-8xl font-extrabold' style={{ textShadow: '0 2px 12px rgba(0,0,0,.6)' }}>{count}</div>}
        {notice && <div className='absolute top-24 inset-x-6 text-center'><span className='px-4 py-2 rounded-full bg-white text-black text-xs font-semibold'>{notice}</span></div>}
        {camErr && mode !== 'text' && (
          <div className='absolute inset-x-6 top-1/3 text-center space-y-3'>
            <p className='text-sm text-slate-200'>{camErr}</p>
            <label className='flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-sm font-bold cursor-pointer'>
              Filmer avec l’appareil photo
              <input type='file' accept='video/*' capture='user' className='hidden' onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; take(f); }} />
            </label>
          </div>
        )}

        <div className='absolute bottom-0 inset-x-0 pb-3 bg-gradient-to-t from-black/60 to-transparent pt-10'>
          {err && <div className='px-4 pb-2 text-center text-xs text-red-300'>{err}</div>}
          {!rec && (
            <div className='flex items-center justify-center gap-5 text-[15px] font-bold mb-3'>
              {MODES.map(([k, l]) => (
                <button key={k} type='button' onClick={() => setMode(k)} className={'px-4 py-1.5 rounded-full ' + (mode === k ? 'bg-white text-black' : 'text-white/80')}>{l}</button>
              ))}
            </div>
          )}
          <div className='flex items-center'>
            <span className='flex-1' />
            {mode === 'text' ? (
              <button type='button' onClick={() => publishStatus(false)} disabled={busy || !statusText.trim()} aria-label='Publier le statut' className='w-[76px] h-[76px] rounded-full bg-white text-black flex items-center justify-center disabled:opacity-40'><Send className='w-8 h-8' /></button>
            ) : (
              <button type='button' onClick={shutter} disabled={!!camErr} aria-label={rec ? 'Arrêter' : 'Prendre'} className='w-[76px] h-[76px] rounded-full border-[5px] border-white flex items-center justify-center disabled:opacity-40'>
                <span className={'bg-white transition-all ' + (rec ? 'w-7 h-7 rounded-md bg-rose-600' : mode === 'photo' ? 'w-14 h-14 rounded-full' : 'w-14 h-14 rounded-full')} />
              </button>
            )}
            <div className='flex-1 overflow-x-auto flex items-center gap-2.5 pl-4 pr-2' style={{ scrollbarWidth: 'none' }}>
              {mode !== 'text' && !rec && FILTER_LABELS.map(([k, l]) => (
                <button key={k || 'none'} type='button' onClick={() => setFilter(k)} className='flex-shrink-0 flex flex-col items-center gap-0.5'>
                  <span className={'w-11 h-11 rounded-full ' + (filter === k ? 'ring-2 ring-white' : 'ring-1 ring-white/30')} style={{ background: SWATCH, filter: FILTERS[k] || 'none' }} />
                  <span className='text-[9px] font-semibold'>{l.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {draftRows.length > 0 && <div className='flex gap-2 overflow-x-auto border-t border-white/10 bg-slate-950 px-3 py-2'>{draftRows.map((d) => <button key={d.id} type='button' onClick={() => resumeDraft(d)} className='flex-shrink-0 rounded-lg bg-slate-800 px-3 py-2 text-left text-xs'><b className='block'>Reprendre le brouillon</b><span className='text-slate-400'>{new Date(d.updated_at).toLocaleDateString('fr-FR')}</span></button>)}</div>}
      <div className='relative flex items-center justify-center gap-8 h-16 text-[15px] font-bold' style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <button type='button' onClick={() => gallery.current && gallery.current.click()} className='absolute left-4 w-10 h-10 rounded-lg bg-white/15 border-2 border-white flex items-center justify-center' aria-label='Galerie'><ImageIcon className='w-5 h-5' /></button>
        <button type='button' onClick={() => onLive && onLive()} className='text-white/60'>LIVE</button>
        <span>CAMÉRA</span>
        <button type='button' onClick={() => gallery.current && gallery.current.click()} className='text-white/60'>CRÉER</button>
      </div>
    </div>
  );
}
