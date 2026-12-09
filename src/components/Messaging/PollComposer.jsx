import { useState } from 'react';
import { Plus } from 'lucide-react';
import Sheet from './Sheet';

export default function PollComposer({ onClose, onSubmit }) {
  const [q, setQ] = useState('');
  const [opts, setOpts] = useState(['', '']);
  const valid = q.trim() && opts.filter((o) => o.trim()).length >= 2;
  return (
    <Sheet title='Créer un sondage' onClose={onClose}>
      <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={150} placeholder='Question' className='w-full mb-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-500' />
      {opts.map((o, i) => (
        <input key={i} value={o} onChange={(e) => setOpts((l) => l.map((x, j) => (j === i ? e.target.value : x)))} maxLength={80} placeholder={`Option ${i + 1}`} className='w-full mb-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-500' />
      ))}
      {opts.length < 10 && (
        <button type='button' onClick={() => setOpts((l) => [...l, ''])} className='flex items-center text-xs text-purple-300 mb-3'><Plus className='w-4 h-4 mr-1' />Ajouter une option</button>
      )}
      <button type='button' disabled={!valid} onClick={() => onSubmit({ q: q.trim(), o: opts.map((o) => o.trim()).filter(Boolean) })} className='w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-sm font-semibold disabled:opacity-40'>Envoyer le sondage</button>
    </Sheet>
  );
}
