import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

const SIZES = {
  small: { w: 34, iris: 14, pupil: 7, max: 5 },
  medium: { w: 46, iris: 20, pupil: 10, max: 8 },
  large: { w: 90, iris: 38, pupil: 18, max: 14 },
};

// L'œil d'OMEGIA : il suit le doigt ou le curseur et cligne régulièrement.
export default function OmegiaEye({ size = 'medium', showModal = true }) {
  const dim = SIZES[size] || SIZES.medium;
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const move = (e) => {
      const p = e.touches ? e.touches[0] : e;
      if (!p || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const dx = p.clientX - (r.left + r.width / 2);
      const dy = p.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(d / 15, dim.max);
      setOffset({ x: (dx / d) * k, y: (dy / d) * k });
    };
    const opts = { passive: true };
    window.addEventListener('pointermove', move, opts);
    window.addEventListener('touchstart', move, opts);
    window.addEventListener('touchmove', move, opts);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('touchstart', move);
      window.removeEventListener('touchmove', move);
    };
  }, [dim.max]);

  useEffect(() => {
    const t = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 160);
    }, 2800);
    return () => clearInterval(t);
  }, []);

  return (
    <>
      <button
        type='button'
        ref={ref}
        onClick={() => showModal && setOpen(true)}
        className='relative inline-flex items-center justify-center select-none flex-shrink-0'
        style={{ width: dim.w, height: dim.w }}
        aria-label='L’œil d’OMEGIA'
      >
        <span className='absolute inset-0 rounded-full blur-md bg-indigo-600/30' />
        <span className='absolute -inset-1 rounded-full border border-purple-500/30 animate-spin-slow pointer-events-none'>
          <span className='absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-cyan-400 rounded-full' />
        </span>
        <span className='relative overflow-hidden rounded-full border-2 border-purple-500/60 bg-slate-900 flex items-center justify-center' style={{ width: dim.w, height: dim.w }}>
          <span className={`absolute inset-0 bg-slate-950 z-20 origin-top transition-transform duration-150 ${blink ? 'scale-y-100' : 'scale-y-0'}`} />
          <span className='absolute inset-0 bg-gradient-to-br from-slate-100 via-purple-50 to-indigo-100 flex items-center justify-center'>
            <span
              className='relative rounded-full flex items-center justify-center'
              style={{
                width: dim.iris,
                height: dim.iris,
                transform: `translate(${offset.x}px, ${offset.y}px)`,
                background: 'radial-gradient(circle, #a855f7 0%, #6366f1 50%, #1e1b4b 100%)',
                transition: 'transform 80ms linear',
              }}
            >
              <span className='bg-slate-950 rounded-full' style={{ width: dim.pupil, height: dim.pupil }}>
                <span className='block ml-auto mt-0.5 mr-0.5 w-1.5 h-1.5 bg-white rounded-full opacity-90' />
              </span>
            </span>
          </span>
        </span>
      </button>

      {open && (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in' onClick={() => setOpen(false)}>
          <div className='relative w-full max-w-sm bg-slate-900 border border-purple-500/40 rounded-2xl p-6 text-slate-100 text-center' onClick={(e) => e.stopPropagation()}>
            <button type='button' onClick={() => setOpen(false)} className='absolute top-3 right-3 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white'>
              <X className='w-4 h-4' />
            </button>
            <div className='flex justify-center mb-3'>
              <OmegiaEye size='large' showModal={false} />
            </div>
            <h3 className='font-bold text-lg bg-gradient-to-r from-purple-400 via-cyan-300 to-indigo-300 bg-clip-text text-transparent'>L’œil d’OMEGIA</h3>
            <p className='text-xs text-slate-300 mt-2 leading-relaxed'>
              Je veille sur l’ambiance d’OMEGIA : bienveillance, partage et créativité. Je ne lis pas tes messages privés.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
