import { useState } from 'react';
import { getTheme, setTheme } from '../../lib/theme';

const OPTIONS = [
  ['dark', 'Sombre', 'Fond sombre, repose les yeux la nuit.'],
  ['light', 'Clair', 'Fond clair (bêta : certains écrans restent sombres, comme les Réels et les statuts).'],
  ['auto', 'Comme le téléphone', 'Suit le réglage de ton téléphone.'],
];

export default function ThemePanel() {
  const [t, setT] = useState(getTheme());
  const pick = (v) => { setTheme(v); setT(v); };
  return (
    <div className='divide-y divide-slate-800 border-y border-slate-800'>
      {OPTIONS.map(([v, label, hint]) => (
        <label key={v} className='flex items-center justify-between gap-3 px-4 py-3.5 cursor-pointer'>
          <span>
            <span className='block text-[15px] text-white'>{label}</span>
            <span className='block text-xs text-slate-500'>{hint}</span>
          </span>
          <input type='radio' name='om-theme' checked={t === v} onChange={() => pick(v)} className='w-5 h-5 accent-purple-600 flex-shrink-0' />
        </label>
      ))}
    </div>
  );
}
