import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Menu déroulant des 3 points d'une discussion (style WhatsApp).
// groups : liste de blocs d'actions séparés par un trait ; more : actions du sous-menu « Plus ».
export default function ChatMenu({ groups, more, onClose }) {
  const [sub, setSub] = useState(false);
  const row = (it) => (
    <button key={it.label} type='button' onClick={it.onClick} className={`w-full text-left px-5 py-3.5 text-[15px] hover:bg-white/5 ${it.danger ? 'text-red-400' : 'text-slate-100'}`}>{it.label}</button>
  );
  return (
    <div className='fixed inset-0 z-[75]' onClick={onClose}>
      <div className='absolute right-2 w-72 max-w-[calc(100%-1rem)] max-h-[80vh] overflow-y-auto rounded-2xl bg-[#111b21] border border-white/5 shadow-2xl py-1' style={{ top: 'calc(env(safe-area-inset-top) + 52px)' }} onClick={(e) => e.stopPropagation()}>
        {sub ? (
          <>
            <button type='button' onClick={() => setSub(false)} className='w-full flex items-center gap-2 px-3 py-3 text-[15px] text-slate-300 hover:bg-white/5'><ChevronLeft className='w-5 h-5' />Plus</button>
            <div className='border-t border-white/10' />
            {more.map(row)}
          </>
        ) : (
          <>
            {groups.map((g, i) => (
              <div key={i} className={i > 0 ? 'border-t border-white/10' : ''}>{g.map(row)}</div>
            ))}
            <div className='border-t border-white/10' />
            <button type='button' onClick={() => setSub(true)} className='w-full flex items-center justify-between px-5 py-3.5 text-[15px] text-slate-100 hover:bg-white/5'>Plus<ChevronRight className='w-5 h-5 text-slate-400' /></button>
          </>
        )}
      </div>
    </div>
  );
}
