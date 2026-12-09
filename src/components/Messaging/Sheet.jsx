import { X } from 'lucide-react';

// Fenêtre en bas d'écran (mobile) ou centrée (grand écran).
export default function Sheet({ title, onClose, children }) {
  return (
    <div className='fixed inset-0 z-[70] bg-black/60 flex items-end md:items-center justify-center' onClick={onClose}>
      <div className='w-full max-w-md max-h-[85vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-t-2xl md:rounded-2xl p-3 text-slate-100' onClick={(e) => e.stopPropagation()}>
        {(title || onClose) && (
          <div className='flex items-center justify-between mb-2'>
            <h3 className='font-bold text-sm text-white'>{title}</h3>
            <button type='button' onClick={onClose} className='p-1.5 rounded-full hover:bg-slate-800'><X className='w-4 h-4' /></button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
