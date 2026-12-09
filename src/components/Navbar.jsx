import { Menu, Search, MessageSquare, Plus } from 'lucide-react';
import OmegiaEye from './OmegiaEye';

// Barre supérieure : menu à gauche ; création, recherche et messagerie à droite.
export default function Navbar({ setActiveTab, onMenu, onCreatePost }) {
  return (
    <header className='sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-purple-900/40 text-slate-100 shadow-xl' style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className='max-w-7xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2'>
        <div className='flex items-center space-x-3 min-w-0'>
          <button type='button' onClick={onMenu} className='p-2 -ml-1 rounded-xl text-slate-200 hover:bg-slate-900' aria-label='Menu' title='Menu'>
            <Menu className='w-7 h-7' />
          </button>
          <button type='button' onClick={() => setActiveTab('feed')} className='font-extrabold text-xl sm:text-2xl tracking-wider bg-gradient-to-r from-purple-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent'>
            OMEGIA
          </button>
          <OmegiaEye size='medium' />
        </div>
        <div className='flex items-center gap-1'>
          <button type='button' onClick={onCreatePost} className='p-2 rounded-full border border-slate-700 bg-slate-900 text-slate-100 hover:border-purple-400' aria-label='Créer' title='Créer une publication'><Plus className='w-6 h-6' /></button>
          <button type='button' onClick={() => setActiveTab('search')} className='p-2 rounded-xl text-slate-200 hover:bg-slate-900' aria-label='Rechercher' title='Rechercher'>
            <Search className='w-6 h-6' />
          </button>
          <button type='button' onClick={() => setActiveTab('chat')} className='p-2 rounded-xl text-slate-200 hover:bg-slate-900' aria-label='Discussions' title='Discussions'><MessageSquare className='w-6 h-6' /></button>

        </div>
      </div>
    </header>
  );
}
