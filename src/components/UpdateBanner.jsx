import { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Download, X } from 'lucide-react';
import { APK_URL, checkForUpdate } from '../lib/update';

// Bannière « Mise à jour disponible » (APK Android uniquement).
export default function UpdateBanner() {
  const [update, setUpdate] = useState(null);
  const [hidden, setHidden] = useState(false);

  const check = useCallback(async () => {
    const u = await checkForUpdate();
    setUpdate(u);
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    check();
    const timer = setInterval(check, 15 * 60 * 1000);
    let handle = null;
    CapApp.addListener('appStateChange', (s) => { if (s.isActive) check(); }).then((h) => { handle = h; });
    return () => {
      clearInterval(timer);
      if (handle) handle.remove();
    };
  }, [check]);

  if (!update || hidden) return null;

  return (
    <div className='fixed top-0 inset-x-0 z-[60] px-3 text-slate-100' style={{ paddingTop: 'calc(env(safe-area-inset-top) + 8px)' }}>
      <div className='max-w-md mx-auto bg-slate-900 border border-purple-500/50 rounded-2xl shadow-2xl p-3 flex items-center gap-3'>
        <div className='p-2 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white flex-shrink-0'>
          <Download className='w-4 h-4' />
        </div>
        <div className='min-w-0 flex-1'>
          <div className='text-sm font-bold text-white'>Mise à jour disponible</div>
          <div className='text-[11px] text-slate-400'>Télécharge puis ouvre le fichier et touche « Installer » : tes données sont conservées.</div>
        </div>
        <a href={APK_URL} className='px-3 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold flex-shrink-0'>Mettre à jour</a>
        <button type='button' onClick={() => setHidden(true)} className='p-1.5 rounded-lg text-slate-400 hover:text-white flex-shrink-0' aria-label='Plus tard'>
          <X className='w-4 h-4' />
        </button>
      </div>
    </div>
  );
}
