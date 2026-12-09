import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import supabase from '../../lib/supabase';

// Réglages de la réponse automatique par IA. L’IA se présente toujours comme assistante : chaque message est marqué « Réponse automatique ».
export default function AutoReplyModal({ isOpen, onClose, currentUser, onChanged }) {
  const [enabled, setEnabled] = useState(false);
  const [delay, setDelay] = useState(60);
  const [persona, setPersona] = useState('');
  const [useHistory, setUseHistory] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!isOpen || !currentUser?.id) return;
    supabase.from('auto_reply_settings').select('*').eq('user_id', currentUser.id).maybeSingle().then(({ data }) => {
      if (!data) return;
      setEnabled(!!data.enabled);
      setDelay(data.delay_seconds || 60);
      setPersona(data.persona || '');
      setUseHistory(!!data.use_history);
    });
  }, [isOpen, currentUser?.id]);

  if (!isOpen) return null;

  const save = async () => {
    setBusy(true);
    setMsg('');
    const row = { user_id: currentUser.id, enabled, delay_seconds: Number(delay), persona: persona.trim().slice(0, 600), use_history: useHistory, updated_at: new Date().toISOString() };
    const { error } = await supabase.from('auto_reply_settings').upsert(row);
    setBusy(false);
    if (error) {
      setMsg('Impossible d’enregistrer : ' + error.message);
      return;
    }
    onChanged && onChanged(enabled);
    onClose();
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in text-slate-100' onClick={onClose}>
      <div className='relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-slate-900 border border-purple-500/40 rounded-3xl p-5 shadow-2xl space-y-3' onClick={(e) => e.stopPropagation()}>
        <div className='flex items-center justify-between'>
          <h3 className='font-extrabold text-base text-white'>🤖 Réponse automatique</h3>
          <button type='button' onClick={onClose} className='p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white'>
            <X className='w-5 h-5' />
          </button>
        </div>
        <p className='text-xs text-slate-400 leading-relaxed'>
          Quand tu l’actives, un assistant IA répond à ta place aux messages privés que tu reçois. Tes contacts voient « 🤖 Réponse automatique » : ils savent que ce n’est pas toi qui écris.
        </p>
        <label className='flex items-center gap-2 text-sm text-slate-200'>
          <input type='checkbox' checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          Activer la réponse automatique
        </label>
        <label className='block text-xs text-slate-400'>
          Délai avant la réponse
          <select value={delay} onChange={(e) => setDelay(e.target.value)} className='mt-1 w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white'>
            {[30, 60, 90, 120].map((v) => <option key={v} value={v}>{v} secondes</option>)}
          </select>
        </label>
        <label className='block text-xs text-slate-400'>
          Ma personnalité (ton, humour, façon de parler)
          <textarea value={persona} onChange={(e) => setPersona(e.target.value)} maxLength={600} rows={3} placeholder='Ex : calme, je plaisante souvent, je tutoie, je réponds court…' className='mt-1 w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white placeholder-slate-500 resize-none' />
        </label>
        <label className='flex items-start gap-2 text-xs text-slate-300'>
          <input type='checkbox' checked={useHistory} onChange={(e) => setUseHistory(e.target.checked)} className='mt-0.5' />
          Imiter mon style à partir de mes messages récents
        </label>
        <p className='text-[11px] text-slate-500 leading-relaxed'>
          Avec cette option, quelques-uns de tes messages récents (sans numéros ni e-mails) et les messages reçus sont envoyés à un service d’IA pour rédiger les réponses. L’IA ne s’engage jamais à ta place (argent, rendez-vous, secrets) et s’arrête dès que tu réponds toi-même.
        </p>
        {msg && <div className='p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300'>{msg}</div>}
        <div className='flex justify-end gap-2'>
          <button type='button' onClick={onClose} className='px-4 py-2 bg-slate-800 text-slate-200 rounded-xl text-xs font-semibold'>Fermer</button>
          <button type='button' onClick={save} disabled={busy} className='px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-60 text-white font-bold rounded-xl text-xs'>
            {busy ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </div>
    </div>
  );
}
