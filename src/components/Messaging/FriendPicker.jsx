import { useEffect, useState } from 'react';
import { Check, Search } from 'lucide-react';
import supabase from '../../lib/supabase';
import { avatarUrl, fullName } from '../../lib/utils';
import Sheet from './Sheet';

// Choisir un ou plusieurs membres (amis d'abord, recherche ensuite).
export default function FriendPicker({ me, friendIds = [], excludeIds = [], title, multi, askTitle, confirmLabel = 'Valider', onConfirm, onClose }) {
  const [friends, setFriends] = useState([]);
  const [query, setQuery] = useState('');
  const [found, setFound] = useState([]);
  const [sel, setSel] = useState({});
  const [name, setName] = useState('');

  useEffect(() => {
    const ids = friendIds.filter((id) => !excludeIds.includes(id)).slice(0, 60);
    if (!ids.length) return;
    supabase.from('profiles').select('*').in('id', ids).then(({ data }) => setFriends(data || []));
  }, []);

  useEffect(() => {
    const q = query.trim().replace(/[%,()]/g, '');
    if (q.length < 2) { setFound([]); return undefined; }
    const t = setTimeout(async () => {
      const { data } = await supabase.from('profiles').select('*')
        .or(`first_name.ilike.%${q}%,last_name.ilike.%${q}%,username.ilike.%${q}%`).neq('id', me).limit(10);
      setFound((data || []).filter((p) => !excludeIds.includes(p.id)));
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const list = query.trim().length >= 2 ? found : friends;
  const picked = Object.values(sel);
  const toggle = (p) => {
    if (!multi) { onConfirm([p], ''); return; }
    setSel((s) => { const n = { ...s }; if (n[p.id]) delete n[p.id]; else n[p.id] = p; return n; });
  };
  const ok = picked.length > 0 && (!askTitle || name.trim());

  return (
    <Sheet title={title} onClose={onClose}>
      {askTitle && (
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder='Nom du groupe' className='w-full mb-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-500' />
      )}
      <div className='relative mb-2'>
        <Search className='absolute left-3 top-2.5 w-4 h-4 text-slate-500' />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder='Rechercher un membre…' className='w-full bg-slate-950 border border-slate-700 rounded-full py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-purple-500' />
      </div>
      {list.length === 0 && <div className='text-xs text-slate-500 text-center py-4'>Aucun membre. Tape un nom pour chercher.</div>}
      {list.map((p) => (
        <button key={p.id} type='button' onClick={() => toggle(p)} className='w-full flex items-center space-x-3 px-2 py-2 rounded-xl hover:bg-slate-800 text-left'>
          <img src={avatarUrl(p)} alt='' className='w-9 h-9 rounded-full object-cover' />
          <span className='flex-1 text-sm truncate'>{fullName(p)}</span>
          {sel[p.id] && <Check className='w-4 h-4 text-purple-300' />}
        </button>
      ))}
      {multi && (
        <button type='button' disabled={!ok} onClick={() => onConfirm(picked, name.trim())} className='mt-3 w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-sm font-semibold disabled:opacity-40'>{confirmLabel} ({picked.length})</button>
      )}
    </Sheet>
  );
}
