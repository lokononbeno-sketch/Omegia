import { useEffect, useState } from 'react';
import { Radio, House, MessageSquare, Compass, User } from 'lucide-react';
import { avatarUrl } from '../lib/utils';

// Navigation principale NEBULA : CORE, PULSE, PORTALS, ECHO et profil.
const DEFAULT_TABS = [
  { id: 'feed', label: 'Accueil', Icon: House },
  { id: 'status', label: 'PULSE', Icon: Radio },
  { id: 'core', label: 'Boussole · Innovations', Icon: Compass },
  { id: 'chat', label: 'ECHO', Icon: MessageSquare },
];
const readTabs = () => {
  try {
    const ids = JSON.parse(localStorage.getItem('om-bottom-tabs') || 'null');
    if (!Array.isArray(ids)) return DEFAULT_TABS;
    const normalized = ids.map((id) => id === 'core' || id === 'feed' ? 'feed' : id === 'discover' || id === 'portals' ? 'core' : id);
    const selected = [...new Set(normalized)]
      .map((id) => DEFAULT_TABS.find((tab) => tab.id === id))
      .filter(Boolean);
    const merged = [...selected];
    DEFAULT_TABS.forEach((tab) => { if (merged.length < 4 && !merged.some((item) => item.id === tab.id)) merged.push(tab); });
    return merged.slice(0, 4);
  } catch { return DEFAULT_TABS; }
};

export default function BottomNav({ activeTab, setActiveTab, badge = 0, profile }) {
  const [typing, setTyping] = useState(false);
  const [tabs, setTabs] = useState(readTabs);
  useEffect(() => {
    const refresh = () => setTabs(readTabs());
    const on = (e) => setTyping(/^(INPUT|TEXTAREA)$/.test(e.target?.tagName || '') && e.target.type !== 'checkbox' && e.target.type !== 'file');
    const off = () => setTyping(false);
    window.addEventListener('focusin', on);
    window.addEventListener('focusout', off);
    window.addEventListener('om-tabs-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('focusin', on);
      window.removeEventListener('focusout', off);
      window.removeEventListener('om-tabs-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  if (typing) return null;
  const cls = (active) => `relative flex-1 min-w-0 py-2 flex items-center justify-center transition-colors ${active ? 'text-purple-300' : 'text-slate-500 hover:text-slate-300'}`;
  const bar = (active) => active && <span className='absolute top-0 h-0.5 w-8 rounded-full bg-gradient-to-r from-purple-500 to-cyan-400' />;
  return (
    <nav className='fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-purple-900/40 text-slate-100' style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className='max-w-xl mx-auto flex items-stretch'>
        {tabs.map(({ id, label, Icon }) => (
          <button key={id} type='button' onClick={() => setActiveTab(id)} className={cls(activeTab === id)} aria-label={label} title={label}>
            {bar(activeTab === id)}
            <span className='relative'>
              <Icon className={`w-5 h-5 ${id === 'status' ? 'text-emerald-400' : id === 'core' ? 'text-cyan-400' : ''}`} />
              {id === 'chat' && badge > 0 && <span className='absolute -top-1 -right-2 min-w-4 h-4 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center'>{badge}</span>}
            </span>
          </button>
        ))}
        <button type='button' onClick={() => setActiveTab('profile')} className={cls(activeTab === 'profile')} aria-label='Mon profil' title='Mon profil'>
          {bar(activeTab === 'profile')}
          {profile?.avatar_url ? <img src={avatarUrl(profile)} alt='' className={`w-6 h-6 rounded-full object-cover ring-2 ${activeTab === 'profile' ? 'ring-purple-400' : 'ring-slate-700'}`} /> : <User className='w-5 h-5' />}
        </button>
      </div>
    </nav>
  );
}
