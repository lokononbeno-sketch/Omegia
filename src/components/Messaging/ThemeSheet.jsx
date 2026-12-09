import { useMemo, useState } from 'react';
import { Check, ImagePlus, RotateCcw } from 'lucide-react';
import Sheet from './Sheet';
import { BUBBLES, DEFAULT_THEME, FONTS, SIZES, WALLS, bubbleStyle, chatFont, fileToWallpaper, wallpaperStyle } from '../../lib/chatTheme';

const chip = (on) => `px-3 py-1.5 rounded-full text-xs font-semibold border ${on ? 'bg-purple-600 border-purple-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-300'}`;
const H = ({ children }) => <h4 className='mt-4 mb-2 text-xs font-bold uppercase tracking-wide text-slate-400'>{children}</h4>;

// Fenêtre « Thème » du menu des 3 points d'une discussion.
export default function ThemeSheet({ theme, onChange, onClose }) {
  const [msg, setMsg] = useState('');
  const wall = useMemo(() => wallpaperStyle(theme), [theme]);

  const apply = (next) => {
    setMsg('');
    if (onChange(next) === false) setMsg('Réglage non enregistré : la mémoire de l’appareil est pleine.');
  };
  const set = (patch) => apply({ ...theme, ...patch });

  const pickImage = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const image = await fileToWallpaper(f);
      apply({ ...theme, wall: 'custom', image });
    } catch (ex) {
      setMsg(ex.message || 'Image refusée.');
    }
  };

  const swatch = (id, label, style) => (
    <button key={id} type='button' onClick={() => set({ wall: id })} className={`relative h-14 rounded-xl border-2 ${theme.wall === id ? 'border-purple-400' : 'border-slate-700'}`} style={style} title={label} aria-label={label}>
      {theme.wall === id && <Check className='w-5 h-5 text-white absolute top-1 right-1 drop-shadow' />}
    </button>
  );

  return (
    <Sheet title='Thème de la discussion' onClose={onClose}>
      {/* Aperçu */}
      <div className='rounded-xl p-3 space-y-2 overflow-hidden border border-slate-700' style={{ ...wall, fontFamily: chatFont(theme) }}>
        <div className='flex justify-start'>
          <div className='px-3 py-1.5 rounded-2xl rounded-tl-sm max-w-[75%]' style={bubbleStyle(theme, false)}>Salut ! Comment vas-tu ?</div>
        </div>
        <div className='flex justify-end'>
          <div className='px-3 py-1.5 rounded-2xl rounded-tr-sm max-w-[75%]' style={bubbleStyle(theme, true)}>Très bien, merci 😊</div>
        </div>
      </div>

      <H>Fond d’écran</H>
      <div className='grid grid-cols-3 gap-2'>
        {WALLS.map((w) => swatch(w.id, w.label, w.style))}
        <label className={`relative h-14 rounded-xl border-2 flex flex-col items-center justify-center text-[11px] text-slate-300 cursor-pointer bg-slate-800 ${theme.wall === 'custom' ? 'border-purple-400' : 'border-slate-700'}`}>
          <ImagePlus className='w-5 h-5' />
          <span>Ma photo</span>
          <input type='file' accept='image/jpeg,image/png,image/webp' className='hidden' onChange={pickImage} />
        </label>
        <label className={`relative h-14 rounded-xl border-2 flex flex-col items-center justify-center text-[11px] text-slate-300 cursor-pointer ${theme.wall === 'color' ? 'border-purple-400' : 'border-slate-700'}`} style={{ background: theme.wallColor }}>
          <span className='px-1.5 rounded bg-black/50'>Couleur</span>
          <input type='color' value={theme.wallColor} onChange={(e) => set({ wall: 'color', wallColor: e.target.value })} className='absolute inset-0 opacity-0 w-full h-full cursor-pointer' aria-label='Couleur de fond' />
        </label>
      </div>
      {theme.wall === 'custom' && (
        <label className='block mt-3 text-xs text-slate-300'>
          Assombrir la photo : {theme.dim} %
          <input type='range' min='0' max='70' step='5' value={theme.dim} onChange={(e) => set({ dim: Number(e.target.value) })} className='w-full accent-purple-500' />
        </label>
      )}

      <H>Bulles</H>
      <div className='flex flex-wrap gap-2'>
        {BUBBLES.map((b) => (
          <button key={b.id} type='button' onClick={() => set({ mine: b.mine, other: b.other })} className={chip(theme.mine === b.mine && theme.other === b.other)}>
            <span className='inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle' style={{ background: b.mine }} />
            {b.label}
          </button>
        ))}
      </div>
      <div className='mt-3 grid grid-cols-2 gap-3 text-xs text-slate-300'>
        <label className='flex items-center justify-between gap-2'>
          Mes messages
          <input type='color' value={theme.mine} onChange={(e) => set({ mine: e.target.value })} className='w-10 h-8 rounded bg-transparent border border-slate-600' />
        </label>
        <label className='flex items-center justify-between gap-2'>
          Ses messages
          <input type='color' value={theme.other} onChange={(e) => set({ other: e.target.value })} className='w-10 h-8 rounded bg-transparent border border-slate-600' />
        </label>
      </div>

      <H>Écriture</H>
      <div className='flex flex-wrap gap-2'>
        {FONTS.map((f) => (
          <button key={f.id} type='button' onClick={() => set({ font: f.id })} className={chip(theme.font === f.id)} style={{ fontFamily: f.css }}>{f.label}</button>
        ))}
      </div>
      <div className='mt-2 flex flex-wrap gap-2'>
        {SIZES.map((s) => (
          <button key={s.id} type='button' onClick={() => set({ size: s.id })} className={chip(theme.size === s.id)}>{s.label}</button>
        ))}
      </div>

      {msg && <div className='mt-3 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300'>{msg}</div>}
      <p className='mt-3 text-[11px] text-slate-500'>Ces réglages sont enregistrés sur cet appareil et s’appliquent à toutes tes discussions.</p>
      <button type='button' onClick={() => apply({ ...DEFAULT_THEME })} className='mt-3 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-semibold'>
        <RotateCcw className='w-4 h-4' />Réinitialiser le thème
      </button>
    </Sheet>
  );
}
