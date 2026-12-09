import { useEffect, useState } from 'react';
import { MessageSquare, UserPlus, Users, X } from 'lucide-react';
import supabase from '../../lib/supabase';
import { avatarUrl, fullName } from '../../lib/utils';
import { INVITE_TEXT, SITE_URL } from '../../lib/invite';

export default function FriendsPage({ friendIds = [], online = [], onOpenProfile, onStartChat }) {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const key = friendIds.join(',');
  const [suggestions, setSuggestions] = useState([]);
  const [skipped, setSkipped] = useState([]);
  const [sent, setSent] = useState([]);

  useEffect(() => {
    supabase.rpc('omegia_suggest_friends', { lim: 20 }).then(({ data }) => setSuggestions(data || []));
  }, [key]);

  const addSuggested = async (p) => {
    const { error } = await supabase.from('friend_requests').insert({ recipient_id: p.id });
    if (!error || /duplicate|unique/i.test(error.message)) setSent((s) => [...s, p.id]);
  };

  const openSuggested = async (p) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', p.id).maybeSingle();
    onOpenProfile && onOpenProfile(data || p);
  };

  useEffect(() => {
    if (!friendIds.length) { setFriends([]); setLoading(false); return; }
    supabase.from('profiles').select('*').in('id', friendIds).then(({ data }) => { setFriends(data || []); setLoading(false); });
  }, [key]);

  const isOn = (p) => online.includes(p.id);
  const sorted = [...friends].sort((a, b) => Number(isOn(b)) - Number(isOn(a)) || fullName(a).localeCompare(fullName(b)));
  const onlineCount = friends.filter(isOn).length;

  return (
    <div className='max-w-xl mx-auto space-y-4 text-slate-100'>
      <h2 className='flex items-center gap-2 text-lg font-extrabold text-white'><Users className='w-5 h-5 text-purple-400' />Ami(e)s <span className='text-xs font-normal text-emerald-400'>{onlineCount} en ligne</span></h2>
      <div className='bg-gradient-to-r from-purple-900/60 to-indigo-900/60 border border-purple-500/30 rounded-2xl p-3'>
        <div className='text-sm font-bold text-white'>Invite tes amis sur OMEGIA</div>
        <p className='text-xs text-slate-300 mt-0.5'>Partage le lien pour qu’ils téléchargent l’appli.</p>
        <div className='mt-2 flex gap-2'>
          <a href={'https://wa.me/?text=' + encodeURIComponent(INVITE_TEXT + ' ' + SITE_URL)} target='_blank' rel='noreferrer' className='flex-1 text-center py-2 rounded-xl bg-[#25d366] text-black text-xs font-extrabold'>WhatsApp</a>
          <button type='button' onClick={async () => { if (navigator.share) { try { await navigator.share({ title: 'OMEGIA', text: INVITE_TEXT, url: SITE_URL }); } catch (e) { /* annulé */ } } else { try { await navigator.clipboard.writeText(SITE_URL); } catch (e) { /* ignore */ } } }} className='flex-1 py-2 rounded-xl bg-white/15 text-white text-xs font-bold'>Autres applis</button>
          <button type='button' onClick={async () => { try { await navigator.clipboard.writeText(SITE_URL); } catch (e) { /* ignore */ } }} className='px-3 py-2 rounded-xl bg-white/15 text-white text-xs font-bold'>Copier</button>
        </div>
      </div>
      {suggestions.filter((p) => !skipped.includes(p.id)).length > 0 && (
        <div>
          <h3 className='text-sm font-bold text-slate-300 mb-2'>Suggestions d’amis</h3>
          <div className='flex gap-3 overflow-x-auto pb-2'>
            {suggestions.filter((p) => !skipped.includes(p.id)).map((p) => (
              <div key={p.id} className='relative w-36 flex-shrink-0 bg-slate-900 border border-slate-800 rounded-2xl p-3 text-center'>
                <button type='button' onClick={() => setSkipped((s) => [...s, p.id])} className='absolute top-1.5 right-1.5 text-slate-500' aria-label='Ignorer'><X className='w-3.5 h-3.5' /></button>
                <button type='button' onClick={() => openSuggested(p)} className='block mx-auto'>
                  <img src={avatarUrl(p)} alt='' className='w-16 h-16 rounded-full object-cover mx-auto' />
                  <div className='mt-2 text-sm font-semibold text-white truncate'>{fullName(p)}</div>
                </button>
                <div className='text-[11px] text-slate-500 h-4'>{p.mutual > 0 ? p.mutual + ' ami(s) en commun' : ''}</div>
                <button type='button' disabled={sent.includes(p.id)} onClick={() => addSuggested(p)} className='mt-2 w-full flex items-center justify-center space-x-1 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-xs font-bold disabled:opacity-50'>
                  <UserPlus className='w-3.5 h-3.5' /><span>{sent.includes(p.id) ? 'Envoyée' : 'Ajouter'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      {loading ? (
        <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div>
      ) : sorted.length === 0 ? (
        <div className='text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 text-xs text-slate-500'>Pas encore d’amis. Ouvre le profil d’un membre pour lui envoyer une demande.</div>
      ) : (
        <div className='bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800 overflow-hidden'>
          {sorted.map((p) => (
            <div key={p.id} className='flex items-center gap-3 p-3'>
              <button type='button' onClick={() => onOpenProfile && onOpenProfile(p)} className='flex items-center gap-3 min-w-0 flex-1 text-left'>
                <span className='relative flex-shrink-0'>
                  <img src={avatarUrl(p)} alt='' className='w-11 h-11 rounded-full object-cover' />
                  {isOn(p) && <span className='absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-slate-900' />}
                </span>
                <span className='min-w-0'>
                  <span className='block text-sm font-semibold text-white truncate'>{fullName(p)}</span>
                  <span className={`block text-[11px] ${isOn(p) ? 'text-emerald-400' : 'text-slate-500'}`}>{isOn(p) ? 'En ligne' : 'Hors ligne'}</span>
                </span>
              </button>
              <button type='button' onClick={() => onStartChat && onStartChat(p.id)} className='p-2.5 rounded-full bg-slate-800 text-purple-300 hover:text-white' title='Écrire'><MessageSquare className='w-4 h-4' /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
