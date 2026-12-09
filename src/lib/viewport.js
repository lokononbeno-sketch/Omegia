import { useEffect, useState } from 'react';

// Zone réellement visible de l'écran. Sur Android, quand le clavier s'ouvre, la WebView ne réduit pas
// toujours la page : la barre de saisie reste alors cachée derrière le clavier. On suit donc la zone visible
// (visualViewport) pour que la discussion occupe exactement l'espace au-dessus du clavier.
let fullHeight = 0;
let lastWidth = 0;

function read() {
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  const h = vv ? vv.height : window.innerHeight;
  if (window.innerWidth !== lastWidth) {
    lastWidth = window.innerWidth;
    fullHeight = 0;
  }
  fullHeight = Math.max(fullHeight, window.innerHeight, h);
  return {
    height: Math.round(h),
    top: vv ? Math.max(0, Math.round(vv.offsetTop)) : 0,
    mobile: window.matchMedia ? window.matchMedia('(max-width: 767px)').matches : window.innerWidth < 768,
    keyboard: fullHeight - h > 120,
  };
}

export function useVisualViewport() {
  const [vp, setVp] = useState(read);

  useEffect(() => {
    const update = () => {
      const next = read();
      setVp((prev) => (prev.height === next.height && prev.top === next.top && prev.mobile === next.mobile && prev.keyboard === next.keyboard ? prev : next));
    };
    const vv = window.visualViewport;
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    if (vv) {
      vv.addEventListener('resize', update);
      vv.addEventListener('scroll', update);
    }
    update();
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      if (vv) {
        vv.removeEventListener('resize', update);
        vv.removeEventListener('scroll', update);
      }
    };
  }, []);

  return vp;
}
