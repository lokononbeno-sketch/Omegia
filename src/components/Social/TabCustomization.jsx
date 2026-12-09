import { useState } from 'react';
import { ArrowLeft, GripVertical, RotateCcw, Save } from 'lucide-react';

const ITEMS = [
  ['feed', 'Actualités'], ['status', 'Statuts'], ['chat', 'Discussions'],
  ['groups', 'Groupes et pages'], ['notifications', 'Notifications'],
];
const DEFAULT = ITEMS.map(([id]) => id);
const read = () => {
  try {
    const ids = JSON.parse(localStorage.getItem('om-bottom-tabs') || 'null');
    return Array.isArray(ids) ? [...ids.filter((id) => DEFAULT.includes(id)), ...DEFAULT.filter((id) => !ids.includes(id))] : DEFAULT;
  } catch { return DEFAULT; }
};
export default function TabCustomization({ onBack }) {
  const [ids, setIds] = useState(read);
  const [saved, setSaved] = useState(false);
  const move = (index, delta) => {
    const next = [...ids];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setIds(next);
    setSaved(false);
  };
  const save = () => {
    localStorage.setItem('om-bottom-tabs', JSON.stringify(ids));
    window.dispatchEvent(new Event('om-tabs-updated'));
    setSaved(true);
  };
  const reset = () => { setIds(DEFAULT); setSaved(false); };
  return (
    <div className='max-w-xl mx-auto px-3 pb-8 text-slate-100'>
      <div className='flex items-center h-12'>
        <button type='button' onClick={onBack} className='p-2 rounded-full hover:bg-slate-900' aria-label='Retour'><ArrowLeft className='w-5 h-5' /></button>
        <h1 className='flex-1 text-center font-semibold'>Personnaliser la barre d’onglets</h1><span className='w-9' />
      </div>
      <p className='text-sm text-slate-400 px-2 py-3'>Choisis l’ordre de tes raccourcis. Le profil reste toujours accessible à droite.</p>
      <div className='rounded-2xl border border-slate-800 bg-slate-900 divide-y divide-slate-800'>
        {ids.map((id, i) => <div key={id} className='flex items-center gap-3 px-3 py-3'>
          <GripVertical className='w-4 h-4 text-slate-500' />
          <span className='flex-1 text-sm'>{ITEMS.find((x) => x[0] === id)?.[1]}</span>
          <button type='button' disabled={i === 0} onClick={() => move(i, -1)} className='px-3 py-1 rounded-lg bg-slate-800 disabled:opacity-30' aria-label='Monter'>↑</button>
          <button type='button' disabled={i === ids.length - 1} onClick={() => move(i, 1)} className='px-3 py-1 rounded-lg bg-slate-800 disabled:opacity-30' aria-label='Descendre'>↓</button>
        </div>)}
      </div>
      <div className='flex gap-2 mt-4'>
        <button type='button' onClick={reset} className='flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 text-sm'><RotateCcw className='w-4 h-4' />Réinitialiser</button>
        <button type='button' onClick={save} className='flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-purple-600 text-sm font-bold'><Save className='w-4 h-4' />Enregistrer</button>
      </div>
      {saved && <p className='text-sm text-emerald-400 mt-3 text-center'>Ordre enregistré sur cet appareil.</p>}
    </div>
  );
}
