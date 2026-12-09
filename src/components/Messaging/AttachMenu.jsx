import { BarChart3, Camera, FileText, Headphones, Image as ImageIcon, MapPin, User } from 'lucide-react';

const FILE_ITEMS = [
  { k: 'gallery', label: 'Galerie', icon: ImageIcon, color: 'bg-fuchsia-600', accept: 'image/*,video/*' },
  { k: 'camera', label: 'Caméra', icon: Camera, color: 'bg-rose-600', accept: 'image/*', capture: 'environment' },
  { k: 'document', label: 'Document', icon: FileText, color: 'bg-indigo-600', accept: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,application/*' },
  { k: 'audio', label: 'Audio', icon: Headphones, color: 'bg-orange-600', accept: 'audio/*' },
];
const ACTIONS = [
  { k: 'location', label: 'Position', icon: MapPin, color: 'bg-emerald-600' },
  { k: 'contact', label: 'Contact', icon: User, color: 'bg-sky-600' },
  { k: 'poll', label: 'Sondage', icon: BarChart3, color: 'bg-teal-600' },
];

export default function AttachMenu({ onFile, onAction }) {
  return (
    <div className='mx-2 mb-1 p-3 rounded-2xl bg-slate-800 border border-slate-700 grid grid-cols-4 gap-3'>
      {FILE_ITEMS.map((it) => (
        <label key={it.k} className='flex flex-col items-center text-[11px] text-slate-300 cursor-pointer'>
          <span className={`w-12 h-12 rounded-full flex items-center justify-center text-white ${it.color}`}><it.icon className='w-5 h-5' /></span>
          <span className='mt-1'>{it.label}</span>
          <input type='file' accept={it.accept} capture={it.capture} className='hidden' onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }} />
        </label>
      ))}
      {ACTIONS.map((it) => (
        <button key={it.k} type='button' onClick={() => onAction(it.k)} className='flex flex-col items-center text-[11px] text-slate-300'>
          <span className={`w-12 h-12 rounded-full flex items-center justify-center text-white ${it.color}`}><it.icon className='w-5 h-5' /></span>
          <span className='mt-1'>{it.label}</span>
        </button>
      ))}
    </div>
  );
}
