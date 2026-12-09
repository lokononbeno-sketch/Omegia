import { useCallback, useEffect, useState } from 'react';
import supabase from '../../lib/supabase';
import { attachAuthors } from '../../lib/authors';
import { fullName, timeAgo } from '../../lib/utils';
import { PAY_NUMBERS, PRICE_PER_MONTH } from '../../lib/premium';

const inputCls = 'w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500';
const STATUS = { pending: ['En attente', 'text-amber-300'], approved: ['Validé', 'text-emerald-300'], rejected: ['Refusé', 'text-red-300'] };

// Premium : l'utilisateur paie sur un numéro Mobile Money, envoie sa preuve, l'admin valide.
export default function PremiumPanel({ me, premiumUntil, isAdmin, onChange }) {
  const [operator, setOperator] = useState('mtn');
  const [months, setMonths] = useState(1);
  const [phone, setPhone] = useState('');
  const [ref, setRef] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [mine, setMine] = useState([]);
  const [queue, setQueue] = useState([]);

  const load = useCallback(async () => {
    const { data } = await supabase.from('premium_requests').select('*').eq('user_id', me).order('created_at', { ascending: false }).limit(10);
    setMine(data || []);
    if (isAdmin) {
      const { data: q } = await supabase.from('premium_requests').select('*').eq('status', 'pending').order('created_at', { ascending: true }).limit(50);
      setQueue(await attachAuthors((q || []).map((x) => ({ ...x, author_id: x.user_id }))));
    }
  }, [me, isAdmin]);

  useEffect(() => { load(); }, [load]);

  const send = async () => {
    if (!phone.trim() || !ref.trim()) { setMsg('Indique le numéro qui a payé et la référence de la transaction.'); return; }
    setBusy(true);
    setMsg('');
    const { error } = await supabase.from('premium_requests').insert({ operator, sender_phone: phone.trim(), tx_ref: ref.trim(), amount: PRICE_PER_MONTH * months, months });
    setBusy(false);
    if (error) { setMsg('Envoi impossible : ' + error.message); return; }
    setPhone(''); setRef('');
    setMsg('Demande envoyée ✅ Elle sera validée dès que le paiement est vérifié.');
    load();
  };

  const decide = async (id, ok) => {
    const { error } = await supabase.rpc('omegia_premium_decide', { p_request: id, p_ok: ok });
    if (error) setMsg('Action impossible : ' + error.message);
    await load();
    if (onChange) onChange();
  };

  const active = premiumUntil && new Date(premiumUntil) > new Date();
  const opName = (k) => (PAY_NUMBERS.find((n) => n[0] === k) || [k, k])[1];

  return (
    <div className='space-y-4 text-slate-100'>
      {active ? (
        <div className='p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm'>⭐ Tu es Premium jusqu’au {new Date(premiumUntil).toLocaleDateString('fr-FR')}. Pas de pubs dans les Réels. Le direct (live) arrive bientôt.</div>
      ) : (
        <div className='text-sm text-slate-300'>Passe Premium : <b>{PRICE_PER_MONTH} FCFA / mois</b>. Plus de pubs dans les Réels et accès aux lives dès qu’ils seront ouverts.</div>
      )}

      <div>
        <div className='text-xs font-bold text-slate-400 mb-1'>1. Envoie le montant sur l’un de ces numéros</div>
        <div className='space-y-1'>
          {PAY_NUMBERS.map(([k, name, num]) => (
            <div key={k} className='flex items-center justify-between bg-slate-800/60 rounded-xl px-3 py-2 text-sm'>
              <span>{name}</span><span className='font-bold tracking-wide'>{num}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className='text-xs font-bold text-slate-400 mb-1'>2. Envoie ta preuve de paiement</div>
        <div className='space-y-2'>
          <select value={operator} onChange={(e) => setOperator(e.target.value)} className={inputCls}>
            {PAY_NUMBERS.map(([k, name]) => <option key={k} value={k}>{name}</option>)}
          </select>
          <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className={inputCls}>
            {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m} mois — {PRICE_PER_MONTH * m} FCFA</option>)}
          </select>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder='Ton numéro qui a payé' inputMode='tel' className={inputCls} />
          <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder='Référence / ID de la transaction' className={inputCls} />
          <button type='button' onClick={send} disabled={busy} className='w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-60 text-white text-sm font-bold'>{busy ? 'Envoi…' : 'J’ai payé, envoyer'}</button>
        </div>
        {msg && <div className='mt-2 text-xs text-cyan-300'>{msg}</div>}
      </div>

      {mine.length > 0 && (
        <div>
          <div className='text-xs font-bold text-slate-400 mb-1'>Mes demandes</div>
          {mine.map((r) => (
            <div key={r.id} className='flex justify-between text-xs py-1'>
              <span>{opName(r.operator)} · {r.amount} F · {timeAgo(r.created_at)}</span>
              <span className={STATUS[r.status][1]}>{STATUS[r.status][0]}</span>
            </div>
          ))}
        </div>
      )}

      {isAdmin && (
        <div className='pt-3 border-t border-slate-800'>
          <div className='text-xs font-bold text-amber-300 mb-1'>Admin : demandes à valider ({queue.length})</div>
          {queue.length === 0 && <div className='text-xs text-slate-500'>Aucune demande en attente.</div>}
          {queue.map((r) => (
            <div key={r.id} className='bg-slate-800/60 rounded-xl p-3 mb-2 text-xs space-y-1'>
              <div className='font-semibold text-sm'>{fullName(r.author)}</div>
              <div>{opName(r.operator)} · {r.amount} F ({r.months} mois)</div>
              <div>N° : {r.sender_phone} · Réf : {r.tx_ref}</div>
              <div className='flex gap-2 pt-1'>
                <button type='button' onClick={() => decide(r.id, true)} className='flex-1 py-1.5 rounded-lg bg-emerald-600 font-bold'>Valider</button>
                <button type='button' onClick={() => decide(r.id, false)} className='flex-1 py-1.5 rounded-lg bg-slate-700 font-bold'>Refuser</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
