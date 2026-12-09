import { useEffect, useRef, useState } from 'react';
import { isLib, libTitle, startLibrary } from '../../lib/sounds';

// Son d'un Réel : fichier audio ou boucle de la bibliothèque. Ne joue que lorsque le Réel est à l'écran.
export default function ReelSound({ url, title }) {
  const box = useRef(null);
  const audio = useRef(null);
  const [vis, setVis] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || !window.IntersectionObserver) { setVis(true); return undefined; }
    const io = new IntersectionObserver(([e]) => setVis(e.intersectionRatio > 0.6), { threshold: [0, 0.6, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!url || !vis) return undefined;
    if (isLib(url)) {
      const h = startLibrary(url.slice(4));
      return () => h.stop();
    }
    const a = audio.current;
    if (a) { a.currentTime = 0; a.play().catch(() => {}); }
    return () => { if (a) a.pause(); };
  }, [url, vis]);

  if (!url) return null;
  const label = title || (isLib(url) ? libTitle(url) : '');
  return (
    <span ref={box} className='absolute inset-0 pointer-events-none'>
      {!isLib(url) && <audio ref={audio} src={url} loop preload='auto' className='hidden' />}
      {label && <span className='absolute left-3 bottom-1 max-w-[60%] truncate px-2 py-0.5 rounded-full bg-black/40 text-[11px] font-semibold'>♫ {label}</span>}
    </span>
  );
}
