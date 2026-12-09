import { useEffect, useState } from 'react';
import { Crown, Users, FileText, MessageSquare, Radio, MessagesSquare } from 'lucide-react';
import supabase from '../../lib/supabase';
import { avatarUrl, fullName, timeAgo } from '../../lib/utils';

export default function AdminDashboard({ currentUser }) {
  const [stats, setStats] = useState(null);
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!currentUser?.is_admin) return;
    supabase.rpc('admin_stats').then(({ data, error: err }) => {
      if (err) setError('Statistiques indisponibles : ' + err.message + ' (exécute supabase/react_v2.sql).');
      else setStats(data);
    });
    supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(20).then(({ data }) => setMembers(data || []));
  }, [currentUser?.is_admin]);

  if (!currentUser?.is_admin) {
    return <div className='max-w-md mx-auto text-center py-16 text-sm text-slate-400'>Cet espace est réservé à l’équipe OMEGIA.</div>;
  }

  const card = (Icon, label, value, cls) => (
    <div className='bg-slate-900 border border-slate-800 rounded-2xl p-4'>
      <div className={`flex items-center gap-1.5 text-xs mb-1 ${cls}`}><Icon className='w-4 h-4' />{label}</div>
      <div className='text-2xl font-extrabold text-white'>{value ?? '—'}</div>
    </div>
  );

  return (
    <div className='max-w-3xl mx-auto space-y-5 pb-16 text-slate-100'>
      <h2 className='flex items-center gap-2 text-lg font-extrabold text-white'><Crown className='w-5 h-5 text-amber-400' />Tableau de bord</h2>
      {error && <div className='p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300'>{error}</div>}
      <div className='grid grid-cols-2 sm:grid-cols-3 gap-3'>
        {card(Users, 'Membres', stats?.members, 'text-purple-300')}
        {card(FileText, 'Publications', stats?.posts, 'text-cyan-300')}
        {card(Radio, 'Stories actives', stats?.stories, 'text-emerald-300')}
        {card(MessagesSquare, 'Discussions', stats?.conversations, 'text-indigo-300')}
        {card(MessageSquare, 'Messages', stats?.messages, 'text-amber-300')}
      </div>
      <p className='text-[11px] text-slate-500'>Les statistiques sont des totaux : le contenu des messages privés n’est jamais accessible.</p>
      <h3 className='text-sm font-bold text-slate-300'>Derniers membres</h3>
      <div className='bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800'>
        {members.map((m) => (
          <div key={m.id} className='flex items-center space-x-3 p-3'>
            <img src={avatarUrl(m)} alt='' className='w-9 h-9 rounded-full object-cover' />
            <div className='min-w-0 flex-1'>
              <div className='text-sm font-semibold text-white truncate'>{fullName(m)}</div>
              {m.username && <div className='text-[11px] text-slate-400'>@{m.username}</div>}
            </div>
            <div className='text-[11px] text-slate-500'>{timeAgo(m.created_at)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
