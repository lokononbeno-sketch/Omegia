import { useCallback, useEffect, useState } from 'react';
import { LifeBuoy, Send } from 'lucide-react';
import supabase from '../../lib/supabase';
import { timeAgo } from '../../lib/utils';

const inputCls = 'w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500';

export default function SupportPage({ currentUser }) {
  const me = currentUser?.id;
  const [tickets, setTickets] = useState([]);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.from('support_tickets').select('*').eq('user_id', me).order('created_at', { ascending: false });
    setTickets(data || []);
  }, [me]);

  useEffect(() => { load(); }, [load]);

  const send = async (e) => {
    e.preventDefault();
    if (!body.trim()) { setMsg('Décris ton problème.'); return; }
    setBusy(true);
    setMsg('');
    const { error } = await supabase.from('support_tickets').insert({ subject: subject.trim() || null, body: body.trim() });
    setBusy(false);
    if (error) { setMsg('Envoi impossible : ' + error.message); return; }
    setSubject('');
    setBody('');
    setMsg('Message envoyé à l’équipe ✅');
    load();
  };

  return (
    <div className='max-w-xl mx-auto space-y-4 text-slate-100'>
      <h2 className='flex items-center gap-2 text-lg font-extrabold text-white'><LifeBuoy className='w-5 h-5 text-purple-400' />Aide et assistance</h2>
      <form onSubmit={send} className='bg-slate-900 border border-purple-500/30 rounded-2xl p-3 space-y-2'>
        <input className={inputCls} placeholder='Sujet (facultatif)' value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={100} />
        <textarea className={inputCls + ' resize-none'} rows={4} placeholder='Explique-nous ce qui ne va pas…' value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} />
        {msg && <div className='text-xs text-cyan-300'>{msg}</div>}
        <button type='submit' disabled={busy} className='w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2'><Send className='w-4 h-4' />{busy ? 'Envoi…' : 'Envoyer'}</button>
      </form>

      {tickets.length > 0 && (
        <>
          <h3 className='text-sm font-bold text-slate-300 px-1'>Mes demandes</h3>
          <div className='bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800'>
            {tickets.map((t) => (
              <div key={t.id} className='p-3'>
                <div className='flex items-center justify-between gap-2'>
                  <div className='text-sm font-semibold text-white truncate'>{t.subject || 'Sans sujet'}</div>
                  <span className='text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-700 text-slate-200 flex-shrink-0'>{t.status === 'open' ? 'Ouverte' : t.status}</span>
                </div>
                <p className='text-xs text-slate-400 mt-1 break-words'>{t.body}</p>
                <div className='text-[11px] text-slate-600 mt-1'>{timeAgo(t.created_at)}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
