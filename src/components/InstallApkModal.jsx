import { Download, Smartphone, X } from 'lucide-react';

const APK_URL = 'https://gitlab.com/api/v4/projects/88621748/jobs/artifacts/main/raw/dist/OMEGIA.apk?job=android-apk';

export default function InstallApkModal({ isOpen, onClose }) {
  if (!isOpen) return null;
  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in text-slate-100' onClick={onClose}>
      <div className='relative w-full max-w-md bg-slate-900 border border-purple-500/40 rounded-3xl p-6 shadow-2xl' onClick={(e) => e.stopPropagation()}>
        <button type='button' onClick={onClose} className='absolute top-4 right-4 p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white'>
          <X className='w-5 h-5' />
        </button>
        <div className='flex items-center space-x-3 mb-4'>
          <div className='p-2.5 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white'>
            <Smartphone className='w-6 h-6' />
          </div>
          <div>
            <h3 className='font-extrabold text-base text-white'>Installer OMEGIA sur Android</h3>
            <p className='text-xs text-slate-400'>Icône sur l’écran d’accueil, plein écran, notes vocales.</p>
          </div>
        </div>
        <ol className='text-xs text-slate-300 space-y-1.5 list-decimal pl-5 mb-4'>
          <li>Télécharge le fichier APK ci-dessous.</li>
          <li>Ouvre-le et autorise l’installation depuis cette source si Android le demande.</li>
          <li>Lance OMEGIA et connecte-toi avec ton compte.</li>
        </ol>
        <a href={APK_URL} className='w-full py-3 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:brightness-125 text-white font-bold rounded-2xl shadow-xl flex items-center justify-center space-x-2 text-sm'>
          <Download className='w-4 h-4' />
          <span>Télécharger l’APK</span>
        </a>
      </div>
    </div>
  );
}
