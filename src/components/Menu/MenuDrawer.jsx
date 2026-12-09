import { useState } from 'react';
import { Compass, MessageSquare, Orbit, Settings, LifeBuoy, LogOut, Crown, X, Smartphone, Download, Sparkles, Users, Gamepad2, ShoppingBag, User, ChevronDown, ChevronUp, ShieldCheck, Globe, Radio } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { useAuth } from '../../contexts/AuthContext';
import { avatarUrl } from '../../lib/utils';
import { APK_URL, checkForUpdate } from '../../lib/update';
import InstallApkModal from '../InstallApkModal';

function MenuRow({ icon: Icon, label, onClick, color = 'text-slate-300', right }) {
  return <button type='button' onClick={onClick} className='w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left hover:bg-slate-800/80 text-slate-100'><Icon className={`w-5 h-5 ${color}`} /><span className='flex-1 text-sm'>{label}</span>{right}</button>;
}

export default function MenuDrawer({ open, onClose, profile, pending = 0, onlineCount = 0, onNavigate, onAssistant }) {
  const { signOut } = useAuth();
  const native = Capacitor.isNativePlatform();
  const [extras, setExtras] = useState(false);
  const [settings, setSettings] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [upd, setUpd] = useState('idle');
  const go = (tab, extra) => { onClose(); onNavigate(tab, extra); };
  const verify = async () => { setUpd('checking'); const update = await checkForUpdate(); setUpd(update ? 'available' : 'latest'); };
  return <>
    {open && <div className='fixed inset-0 z-[55] flex animate-fade-in'>
      <aside className='w-[86%] max-w-sm h-full bg-[#090817] border-r border-purple-500/30 flex flex-col text-slate-100' style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className='flex-1 overflow-y-auto p-3 space-y-3'>
          <button type='button' onClick={() => go('profile')} className='w-full flex items-center gap-3 p-3 bg-slate-900/90 border border-purple-500/30 rounded-2xl text-left'>
            <img src={avatarUrl(profile)} alt='' className='w-12 h-12 rounded-full object-cover ring-2 ring-purple-500/60' />
            <span className='min-w-0 flex-1'><span className='block font-bold text-white truncate'>{profile?.full_name || 'Mon espace'}</span><span className='block text-xs text-purple-300'>Noyau personnel Ω · Voir le profil</span></span>
            {profile?.is_admin && <Crown className='w-5 h-5 text-amber-400 fill-amber-400' />}
          </button>

          <div className='rounded-2xl border border-purple-500/30 bg-gradient-to-br from-[#1B1230] to-[#0C172A] p-3'>
            <div className='px-2 pb-2 text-[10px] tracking-[0.22em] font-bold text-purple-200'>UNIVERS OMEGIA</div>
            <MenuRow icon={Compass} label='CORE · Accueil de l’univers' color='text-purple-300' onClick={() => go('core')} />
            <MenuRow icon={Orbit} label='ORBIT · Constellation relationnelle' color='text-violet-300' onClick={() => go('core')} />
            <MenuRow icon={MessageSquare} label='ECHO · Messagerie augmentée' color='text-cyan-300' onClick={() => go('chat')} right={pending > 0 ? <span className='rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold'>{pending}</span> : null} />
            <MenuRow icon={Radio} label='PULSE · Présence et états' color='text-emerald-300' onClick={() => go('status')} />
            <MenuRow icon={Globe} label='PORTALS · Découvertes' color='text-cyan-300' onClick={() => go('discover')} />
          </div>

          <div className='rounded-2xl border border-slate-800 bg-slate-900/70 p-2'>
            <div className='px-2 pt-1 pb-2 text-[10px] tracking-[0.18em] text-slate-400'>ESPACE CRÉATEUR</div>
            {profile?.is_admin && <MenuRow icon={Crown} label='Panneau créateur' color='text-amber-300' onClick={() => go('admin')} />}
            <MenuRow icon={Sparkles} label='Assistant OMEGIA' color='text-emerald-300' onClick={() => { onClose(); onAssistant(); }} />
            <MenuRow icon={Users} label='Communautés WORLDS' onClick={() => go('groups', 'group')} />
          </div>

          <div className='rounded-2xl border border-slate-800 bg-slate-900/70 p-2'>
            <button type='button' onClick={() => setExtras(!extras)} className='w-full flex items-center gap-3 px-2 py-2 text-left text-sm font-semibold'><Sparkles className='w-5 h-5 text-fuchsia-300' /><span className='flex-1'>Modules complémentaires</span>{extras ? <ChevronUp className='w-4 h-4' /> : <ChevronDown className='w-4 h-4' />}</button>
            {extras && <>
              <MenuRow icon={Gamepad2} label='OMEGIA Games' onClick={() => go('games')} />
              <MenuRow icon={User} label='OMEGIA Avatars' onClick={() => go('avatars')} />
              <MenuRow icon={ShoppingBag} label='Afri Nova Store' onClick={() => go('shop')} />
              <MenuRow icon={LifeBuoy} label='Aide et assistance' onClick={() => go('support')} />
            </>}
          </div>

          <div className='rounded-2xl border border-slate-800 bg-slate-900/70 p-2'>
            <button type='button' onClick={() => setSettings(!settings)} className='w-full flex items-center gap-3 px-2 py-2 text-left text-sm font-semibold'><Settings className='w-5 h-5 text-slate-300' /><span className='flex-1'>Paramètres et confidentialité</span>{settings ? <ChevronUp className='w-4 h-4' /> : <ChevronDown className='w-4 h-4' />}</button>
            {settings && <>
              <MenuRow icon={Settings} label='Tous les paramètres' onClick={() => go('settings')} />
              <MenuRow icon={ShieldCheck} label='Confidentialité et sécurité' onClick={() => go('settings', 'find')} />
              <MenuRow icon={Smartphone} label='Économie de données · SIGNAL' onClick={() => go('settings', 'soon:Utilisation de données mobiles')} />
              <MenuRow icon={Globe} label='Langue' onClick={() => go('settings', 'language')} />
            </>}
          </div>
          <div className='rounded-2xl border border-slate-800 bg-slate-900/70 p-2'>
            {native ? <><MenuRow icon={Download} label={upd === 'checking' ? 'Vérification…' : upd === 'latest' ? 'Application à jour' : 'Rechercher une mise à jour'} color='text-emerald-300' onClick={verify} />{upd === 'available' && <a href={APK_URL} className='block mx-2 my-2 py-3 rounded-xl text-sm font-bold text-center text-white bg-gradient-to-r from-purple-600 to-cyan-600'>Télécharger la mise à jour</a>}</> : <MenuRow icon={Smartphone} label='Installer OMEGIA sur téléphone' color='text-emerald-300' onClick={() => { onClose(); setInstallOpen(true); }} />}
            <MenuRow icon={LifeBuoy} label='Aide' onClick={() => go('support')} />
          </div>
        </div>
        <div className='p-3 border-t border-slate-800' style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}>
          <button type='button' onClick={() => { onClose(); signOut(); }} className='w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-red-300 font-semibold flex items-center justify-center gap-2'><LogOut className='w-5 h-5' />Déconnexion</button>
        </div>
      </aside>
      <button type='button' onClick={onClose} className='flex-1 bg-black/60' aria-label='Fermer le menu'><X className='w-6 h-6 text-white/70 m-4' /></button>
    </div>}
    <InstallApkModal isOpen={installOpen} onClose={() => setInstallOpen(false)} />
  </>;
}
