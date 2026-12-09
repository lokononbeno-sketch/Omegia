import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, MapPin, Plus, Trash2 } from 'lucide-react';
import supabase from '../../lib/supabase';

const inputCls = 'w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500';
const fmt = (iso) => new Date(iso).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

export default function EventsPage({ currentUser }) {
  const me = currentUser?.id;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', location: '', starts_at: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    const since = new Date(Date.now() - 86400000).toISOString();
    const { data, error } = await supabase.from('events').select('*, rsvps:event_rsvps(user_id,status)').gte('starts_at', since).order('starts_at', { ascending: true }).limit(100);
    if (error) setErr('Chargement impossible : ' + error.message);
    setItems(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.starts_at) { setErr('Indique un titre et une date.'); return; }
    setBusy(true);
    setErr('');
    const { error } = await supabase.from('events').insert({
      title: form.title.trim(),
      description: form.description.trim() || null,
      location: form.location.trim() || null,
      starts_at: new Date(form.starts_at).toISOString(),
    });
    setBusy(false);
    if (error) { setErr('Création impossible : ' + error.message); return; }
    setForm({ title: '', description: '', location: '', starts_at: '' });
    setCreating(false);
    load();
  };

  const rsvp = async (ev, status) => {
    const mine = ev.rsvps.find((r) => r.user_id === me);
    if (mine && mine.status === status) await supabase.from('event_rsvps').delete().eq('event_id', ev.id).eq('user_id', me);
    else await supabase.from('event_rsvps').upsert({ event_id: ev.id, user_id: me, status }, { onConflict: 'event_id,user_id' });
    load();
  };

  const remove = async (ev) => {
    if (!window.confirm('Supprimer cet évènement ?')) return;
    await supabase.from('event_rsvps').delete().eq('event_id', ev.id);
    await supabase.from('events').delete().eq('id', ev.id);
    load();
  };

  return (
    <div className='max-w-xl mx-auto space-y-4 text-slate-100'>
      <h2 className='flex items-center gap-2 text-lg font-extrabold text-white'><CalendarDays className='w-5 h-5 text-purple-400' />Évènements</h2>
      {err && <div className='p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300'>{err}</div>}

      {creating ? (
        <form onSubmit={create} className='bg-slate-900 border border-purple-500/30 rounded-2xl p-3 space-y-2'>
          <input className={inputCls} placeholder='Titre' value={form.title} onChange={set('title')} maxLength={100} />
          <input className={inputCls} type='datetime-local' value={form.starts_at} onChange={set('starts_at')} />
          <input className={inputCls} placeholder='Lieu (facultatif)' value={form.location} onChange={set('location')} />
          <textarea className={inputCls + ' resize-none'} rows={2} placeholder='Description (facultatif)' value={form.description} onChange={set('description')} maxLength={1000} />
          <div className='flex gap-2'>
            <button type='submit' disabled={busy} className='flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-60 text-white text-sm font-bold'>{busy ? 'Création…' : 'Créer'}</button>
            <button type='button' onClick={() => setCreating(false)} className='px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm'>Annuler</button>
          </div>
        </form>
      ) : (
        <button type='button' onClick={() => setCreating(true)} className='w-full py-2.5 rounded-xl border border-dashed border-purple-500/50 text-purple-300 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-purple-950/30'><Plus className='w-4 h-4' />Créer un évènement</button>
      )}

      {loading ? (
        <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div>
      ) : items.length === 0 ? (
        <div className='text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 text-xs text-slate-500'>Aucun évènement à venir.</div>
      ) : (
        <div className='space-y-3'>
          {items.map((ev) => {
            const mine = ev.rsvps.find((r) => r.user_id === me)?.status;
            const going = ev.rsvps.filter((r) => r.status === 'going').length;
            const maybe = ev.rsvps.filter((r) => r.status === 'maybe').length;
            return (
              <div key={ev.id} className='bg-slate-900 border border-slate-800 rounded-2xl p-4'>
                <div className='flex items-start justify-between gap-2'>
                  <div className='min-w-0'>
                    <div className='text-[11px] font-semibold text-purple-300 capitalize'>{fmt(ev.starts_at)}</div>
                    <h3 className='font-bold text-white break-words'>{ev.title}</h3>
                    {ev.location && <div className='text-xs text-slate-400 flex items-center gap-1 mt-0.5'><MapPin className='w-3.5 h-3.5' />{ev.location}</div>}
                  </div>
                  {ev.created_by === me && <button type='button' onClick={() => remove(ev)} className='p-2 text-slate-500 hover:text-red-400' title='Supprimer'><Trash2 className='w-4 h-4' /></button>}
                </div>
                {ev.description && <p className='mt-2 text-sm text-slate-300 whitespace-pre-wrap break-words'>{ev.description}</p>}
                <div className='mt-3 text-[11px] text-slate-500'>{going} participant{going > 1 ? 's' : ''} · {maybe} peut-être</div>
                <div className='mt-2 flex gap-2'>
                  <button type='button' onClick={() => rsvp(ev, 'going')} className={`flex-1 py-2 rounded-xl text-xs font-bold ${mine === 'going' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white' : 'bg-slate-800 text-slate-200'}`}>Je participe</button>
                  <button type='button' onClick={() => rsvp(ev, 'maybe')} className={`flex-1 py-2 rounded-xl text-xs font-bold ${mine === 'maybe' ? 'bg-purple-900/60 text-purple-200' : 'bg-slate-800 text-slate-200'}`}>Peut-être</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
