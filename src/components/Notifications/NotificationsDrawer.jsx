import { useCallback, useEffect, useState } from 'react';
import { Bell, Check, X } from 'lucide-react';
import supabase from '../../lib/supabase';
import { avatarUrl, fullName, timeAgo } from '../../lib/utils';

export default function NotificationsDrawer({ currentUser, onChanged }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('friend_requests')
      .select('id, created_at, sender:profiles!sender_id(*)')
      .eq('recipient_id', currentUser.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });
    setRequests(data || []);
    setLoading(false);
  }, [currentUser?.id]);

  useEffect(() => { load(); }, [load]);

  const answer = async (id, status) => {
    await supabase.from('friend_requests').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    await load();
    onChanged && onChanged();
  };

  return (
    <div className='max-w-xl mx-auto space-y-4 pb-16 text-slate-100'>
      <h2 className='flex items-center gap-2 text-lg font-extrabold text-white'><Bell className='w-5 h-5 text-purple-400' />Notifications</h2>
      {loading ? (
        <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div>
      ) : requests.length === 0 ? (
        <div className='text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 text-xs text-slate-500'>Aucune notification pour le moment.</div>
      ) : (
        <div className='bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800'>
          {requests.map((r) => (
            <div key={r.id} className='flex items-center space-x-3 p-3'>
              <img src={avatarUrl(r.sender)} alt='' className='w-10 h-10 rounded-full object-cover' />
              <div className='min-w-0 flex-1'>
                <div className='text-sm text-white'><span className='font-semibold'>{fullName(r.sender)}</span> veut devenir ton ami(e)</div>
                <div className='text-[11px] text-slate-500'>{timeAgo(r.created_at)}</div>
              </div>
              <button type='button' onClick={() => answer(r.id, 'accepted')} className='p-2 bg-emerald-600 hover:bg-emerald-500 rounded-full text-white' title='Accepter'><Check className='w-4 h-4' /></button>
              <button type='button' onClick={() => answer(r.id, 'declined')} className='p-2 bg-slate-700 hover:bg-slate-600 rounded-full text-white' title='Refuser'><X className='w-4 h-4' /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
