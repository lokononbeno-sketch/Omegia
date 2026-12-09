import { useEffect, useState } from 'react';
import { Accessibility, Ban, Bell, BookOpen, Box, Briefcase, Camera, ChevronLeft, CirclePlus, Clapperboard, Clock, CreditCard, Download, Eye, FlaskConical, Film, Fingerprint, Flag, Globe, History, Info, Layers, LayoutDashboard, ListChecks, Lock, Megaphone, MessageSquare, Moon, Newspaper, Pin, Search, Settings, ShieldCheck, SlidersHorizontal, Smartphone, Tag, ThumbsUp, User, Users } from 'lucide-react';
import supabase from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { avatarUrl, fullName } from '../../lib/utils';
import { biometricAvailable, disableBiometric, savedBiometricEmail } from '../../lib/biometric';
import ThemePanel from './ThemePanel';
import { noelActive, setNoel } from '../../lib/noel';
import { LABEL_PANEL, PanelBody } from './SettingsPanels';

const fixP = (p) => (p && p.startsWith('soon:') && LABEL_PANEL.has(p.slice(5)) ? 'p:' + p.slice(5) : p);

const DEFAULTS = { discoverable: true, allow_messages: 'everyone', stories_audience: 'everyone', profile_locked: false, allow_requests: true };

// Même organisation que « Paramètres et confidentialité » de Facebook.
// panel : écran réel ; go : page de l'application ; sans l'un ni l'autre : écran « bientôt disponible ».
const SECTIONS = [
  {
    title: 'Votre compte',
    items: [
      { icon: User, label: 'Compte OMEGIA', desc: 'Mot de passe, sécurité, informations personnelles, préférences publicitaires, vérification', panel: 'account' },
    ],
  },
  {
    title: 'Outils et ressources',
    desc: 'Nos outils vous aident à contrôler et gérer votre confidentialité.',
    items: [
      { icon: Lock, label: 'Assistance confidentialité', panel: 'find' },
      { icon: Users, label: 'Centre familial' },
      { icon: Settings, label: 'Paramètres d’audience par défaut', panel: 'audience' },
    ],
  },
  {
    title: 'Préférences',
    desc: 'Personnalisez votre expérience sur OMEGIA.',
    items: [
      { icon: SlidersHorizontal, label: 'Préférences en matière de contenu' },
      { icon: ThumbsUp, label: 'Préférences des réactions' },
      { icon: Bell, label: 'Notifications' },
      { icon: Accessibility, label: 'Accessibilité' },
      { icon: Pin, label: 'Barre d’onglets' },
      { icon: Globe, label: 'Langue et région', panel: 'language' },
      { icon: Film, label: 'Contenu multimédia' },
      { icon: Download, label: 'Visionnage hors ligne' },
      { icon: Clock, label: 'Gestion du temps' },
      { icon: Layers, label: 'Navigateur' },
      { icon: Moon, label: 'Mode sombre', panel: 'dark' },
      { icon: LayoutDashboard, label: 'Tableaux de bord', go: 'dashboard' },
      { icon: Camera, label: 'Suggestions de partage depuis la pellicule' },
      { icon: Megaphone, label: 'Publicités sur le contenu que vous créez', go: 'ads' },
      { icon: FlaskConical, label: 'Accès anticipé aux fonctionnalités' },
    ],
  },
  {
    title: 'Audience et visibilité',
    desc: 'Choisissez qui voit ce que vous partagez sur OMEGIA.',
    items: [
      { icon: ShieldCheck, label: 'Verrouillage du profil', panel: 'audience' },
      { icon: User, label: 'Informations du profil', go: 'profile' },
      { icon: Briefcase, label: 'Mode professionnel' },
      { icon: Search, label: 'Comment les autres peuvent vous trouver et vous contacter', panel: 'find' },
      { icon: Newspaper, label: 'Publications', panel: 'audience' },
      { icon: CirclePlus, label: 'Stories', panel: 'audience' },
      { icon: Flag, label: 'Pages', go: 'groups', extra: 'page' },
      { icon: Clapperboard, label: 'Reels', go: 'reels' },
      { icon: Users, label: 'Followers et contenu public' },
      { icon: Tag, label: 'Profil et identification' },
      { icon: Ban, label: 'Blocage', panel: 'blocking' },
      { icon: Eye, label: 'Statut En ligne' },
    ],
  },
  {
    title: 'Paiements',
    desc: 'Gérez vos infos de paiement et votre activité.',
    items: [
      { icon: CreditCard, label: 'Paiement des publicités', go: 'ads' },
    ],
  },
  {
    title: 'Votre activité',
    desc: 'Examinez votre activité et le contenu dans lequel vous êtes identifié(e).',
    items: [
      { icon: History, label: 'Historique d’activité' },
      { icon: Smartphone, label: 'Autorisations de l’appareil' },
      { icon: Box, label: 'Applications et sites Web' },
      { icon: Briefcase, label: 'Intégrations professionnelles' },
      { icon: Info, label: 'Comment gérer vos informations' },
      { icon: MessageSquare, label: 'Messagerie', panel: 'find' },
    ],
  },
  {
    title: 'Standards de la communauté et mentions légales',
    items: [
      { icon: BookOpen, label: 'Conditions de service' },
      { icon: Lock, label: 'Politique de confidentialité' },
      { icon: ListChecks, label: 'Politique d’utilisation des cookies' },
      { icon: Users, label: 'Standards de la communauté' },
      { icon: Info, label: 'À propos', panel: 'about' },
    ],
  },
];

const PANEL_TITLES = {
  account: 'Compte OMEGIA',
  find: 'Comment les autres peuvent vous trouver',
  audience: 'Audience et visibilité',
  blocking: 'Blocage',
  language: 'Langue et région',
  dark: 'Mode sombre',
  about: 'À propos',
};

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function Toggle({ label, hint, checked, onChange }) {
  return (
    <label className='flex items-center justify-between gap-3 px-4 py-3.5'>
      <span>
        <span className='block text-[15px] text-white'>{label}</span>
        {hint && <span className='block text-xs text-slate-500'>{hint}</span>}
      </span>
      <input type='checkbox' checked={checked} onChange={(e) => onChange(e.target.checked)} className='w-5 h-5 accent-purple-600 flex-shrink-0' />
    </label>
  );
}

function Choice({ label, value, onChange, options }) {
  return (
    <label className='flex items-center justify-between gap-3 px-4 py-3.5'>
      <span className='text-[15px] text-white'>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className='bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white'>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
}

function ItemRow({ it, onClick }) {
  const Icon = it.icon;
  return (
    <button type='button' onClick={onClick} className='w-full flex items-start gap-4 px-4 py-3.5 text-left hover:bg-slate-900 text-slate-100'>
      <Icon className='w-6 h-6 flex-shrink-0 text-slate-200 mt-0.5' />
      <span className='flex-1 min-w-0'>
        <span className='block text-[16px]'>{it.label}</span>
        {it.desc && <span className='block text-xs text-slate-400 mt-0.5'>{it.desc}</span>}
      </span>
    </button>
  );
}

function BlockList({ me }) {
  const [rows, setRows] = useState(null);
  const load = async () => {
    const { data } = await supabase.from('user_blocks').select('blocked_id').eq('blocker_id', me);
    const ids = (data || []).map((r) => r.blocked_id);
    if (!ids.length) { setRows([]); return; }
    const { data: ps } = await supabase.from('profiles').select('*').in('id', ids);
    setRows(ps || []);
  };
  useEffect(() => { load(); }, []);
  const unblock = async (id) => {
    await supabase.from('user_blocks').delete().eq('blocker_id', me).eq('blocked_id', id);
    load();
  };
  if (rows === null) return <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div>;
  if (rows.length === 0) return <div className='px-4 py-8 text-center text-sm text-slate-400'>Tu n’as bloqué personne.</div>;
  return (
    <div className='divide-y divide-slate-800'>
      {rows.map((p) => (
        <div key={p.id} className='flex items-center gap-3 px-4 py-3'>
          <img src={avatarUrl(p)} alt='' className='w-10 h-10 rounded-full object-cover' />
          <span className='flex-1 text-[15px] truncate'>{fullName(p)}</span>
          <button type='button' onClick={() => unblock(p.id)} className='px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold text-purple-300'>Débloquer</button>
        </div>
      ))}
    </div>
  );
}

function AccountPanel({ email }) {
  const [bioAvail, setBioAvail] = useState(false);
  const [bioEmail, setBioEmail] = useState(savedBiometricEmail());
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => { biometricAvailable().then(setBioAvail); }, []);

  const changePw = async () => {
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) setMsg('Modification impossible : ' + error.message);
    else { setMsg('Mot de passe modifié ✅'); setPw(''); }
  };
  const removeFinger = async () => {
    await disableBiometric();
    setBioEmail('');
  };

  return (
    <div className='space-y-4 px-4'>
      {email && <div className='py-3 text-sm text-slate-400'>Compte : <span className='text-slate-100'>{email}</span></div>}

      <div className='bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2'>
        <div className='text-sm font-semibold text-white'>Changer le mot de passe</div>
        <input type='password' value={pw} onChange={(e) => { setPw(e.target.value); setMsg(''); }} placeholder='Nouveau mot de passe (6 caractères minimum)' className='w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500' />
        {msg && <div className='text-xs text-cyan-300'>{msg}</div>}
        <button type='button' onClick={changePw} disabled={pw.length < 6} className='w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-50 text-white text-sm font-bold'>Modifier</button>
      </div>

      {bioAvail && (
        <div className='bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2'>
          <div className='flex items-center gap-2 text-sm font-semibold text-white'><Fingerprint className='w-5 h-5 text-purple-300' />Connexion par empreinte</div>
          {bioEmail ? (
            <>
              <p className='text-xs text-slate-400'>Activée pour {bioEmail} sur cet appareil.</p>
              <button type='button' onClick={removeFinger} className='px-4 py-2 rounded-xl bg-slate-800 text-red-300 text-xs font-bold'>Retirer l’empreinte</button>
            </>
          ) : (
            <p className='text-xs text-slate-400'>Pour l’activer : déconnecte-toi, puis reconnecte-toi avec ton e-mail en laissant la case « Activer la connexion par empreinte » cochée.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function SettingsPage({ currentUser, onNavigate, initialPanel }) {
  const me = currentUser?.id;
  const { user } = useAuth();
  const [vals, setVals] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [panel, setPanelRaw] = useState(fixP(initialPanel || null));
  const setPanel = (p) => setPanelRaw(fixP(p));
  const [q, setQ] = useState('');
  const [noel, setNoelState] = useState(noelActive());
  const toggleNoel = (on) => { setNoel(on); setNoelState(noelActive()); };

  useEffect(() => {
    supabase.from('profile_settings').select('*').eq('user_id', me).maybeSingle().then(({ data }) => {
      if (data) setVals({ ...DEFAULTS, discoverable: data.discoverable, allow_messages: data.allow_messages, stories_audience: data.stories_audience, profile_locked: data.profile_locked, allow_requests: data.allow_requests });
      setLoading(false);
    });
  }, [me]);

  const set = (k) => (v) => { setVals({ ...vals, [k]: v }); setMsg(''); };

  const save = async () => {
    setBusy(true);
    const { error } = await supabase.from('profile_settings').upsert({ user_id: me, ...vals, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    setBusy(false);
    setMsg(error ? 'Enregistrement impossible : ' + error.message : 'Paramètres enregistrés ✅');
  };

  const back = () => {
    if (panel) { setPanel(null); setMsg(''); } else if (onNavigate) onNavigate('feed');
  };

  const open = (it) => {
    setMsg('');
    if (it.go) { if (onNavigate) onNavigate(it.go, it.extra); } else setPanel(it.panel || (LABEL_PANEL.has(it.label) ? 'p:' + it.label : 'soon:' + it.label));
  };

  const needle = q.trim();
  const found = needle ? SECTIONS.flatMap((s) => s.items).filter((it) => norm(it.label).includes(norm(needle))) : null;

  const title = panel
    ? (PANEL_TITLES[panel] || (panel.startsWith('p:') ? panel.slice(2) : panel.startsWith('soon:') ? panel.slice(5) : 'Paramètres'))
    : 'Paramètres et confidentialité';

  const saveBar = (
    <div className='px-4 pt-4 space-y-2'>
      {msg && <div className='text-xs text-cyan-300'>{msg}</div>}
      <button type='button' onClick={save} disabled={busy || loading} className='w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-60 text-white text-sm font-bold'>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
    </div>
  );

  let body = null;
  if (panel === 'find' || panel === 'audience') {
    body = loading ? (
      <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div>
    ) : (
      <>
        <div className='divide-y divide-slate-800 border-y border-slate-800'>
          {panel === 'find' ? (
            <>
              <Toggle label='Profil visible dans la recherche' checked={vals.discoverable} onChange={set('discoverable')} />
              <Toggle label='Recevoir des demandes d’amis' checked={vals.allow_requests} onChange={set('allow_requests')} />
              <Choice label='Qui peut m’écrire' value={vals.allow_messages} onChange={set('allow_messages')} options={[['everyone', 'Tout le monde'], ['friends', 'Mes amis']]} />
            </>
          ) : (
            <>
              <Toggle label='Profil verrouillé' hint='Seuls tes amis voient tes publications.' checked={vals.profile_locked} onChange={set('profile_locked')} />
              <Choice label='Qui voit mes stories et statuts' value={vals.stories_audience} onChange={set('stories_audience')} options={[['everyone', 'Tout le monde'], ['friends', 'Mes amis']]} />
            </>
          )}
        </div>
        {saveBar}
      </>
    );
  } else if (panel === 'blocking') {
    body = <BlockList me={me} />;
  } else if (panel === 'account') {
    body = <AccountPanel email={user?.email} />;
  } else if (panel === 'language') {
    body = <div className='px-4 py-4 text-sm text-slate-300'>Langue de l’application : <span className='text-white font-semibold'>Français</span>. D’autres langues arriveront bientôt.</div>;
  } else if (panel === 'dark') {
    body = <ThemePanel />;
  } else if (panel === 'about') {
    body = <div className='px-4 py-4 text-sm text-slate-300'>OMEGIA : réseau social et messagerie. Pour savoir si tu as la dernière version, ouvre le menu ☰ puis « Rechercher une mise à jour ».</div>;
  } else if (panel && panel.startsWith('p:')) {
    body = <PanelBody label={panel.slice(2)} me={me} onNavigate={onNavigate} />;
  } else if (panel === 'soon:African Shop') {
    body = (
      <div className='px-6 py-12 text-center'>
        <div className='text-5xl mb-3'>🛍️</div>
        <div className='text-lg font-bold text-white'>African Shop</div>
        <p className='mt-2 text-sm text-slate-400'>Le marketplace d’OMEGIA : achète et vends près de chez toi. Bientôt disponible.</p>
      </div>
    );
  } else if (panel) {
    body = <div className='px-4 py-10 text-center text-sm text-slate-400'>Cette option arrive bientôt dans OMEGIA.</div>;
  }

  return (
    <div className='max-w-xl mx-auto text-slate-100 pb-8'>
      <div className='flex items-center h-12'>
        <button type='button' onClick={back} className='p-2 rounded-full hover:bg-slate-900' title='Retour'><ChevronLeft className='w-6 h-6' /></button>
        <h2 className='flex-1 text-center text-[17px] font-semibold text-white truncate'>{title}</h2>
        <span className='w-10' />
      </div>

      {panel ? body : (
        <>
          <div className='px-4 pt-2 pb-1'>
            <div className='flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5'>
              <Search className='w-4 h-4 text-slate-500' />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder='Rechercher dans les paramètres' className='flex-1 bg-transparent text-[15px] text-white placeholder-slate-500 focus:outline-none' />
            </div>
          </div>

          {!found && <Toggle label='❄️ Thème de Noël' hint='Neige, étoiles et touches dorées' checked={noel} onChange={toggleNoel} />}

          {found ? (
            found.length === 0
              ? <div className='px-4 py-8 text-center text-sm text-slate-500'>Aucun résultat.</div>
              : found.map((it) => <ItemRow key={it.label} it={it} onClick={() => open(it)} />)
          ) : (
            SECTIONS.map((s) => (
              <div key={s.title}>
                <h3 className='px-4 pt-6 text-xl font-bold text-white'>{s.title}</h3>
                {s.desc && <p className='px-4 pb-1 text-sm text-slate-400'>{s.desc}</p>}
                {s.items.map((it) => <ItemRow key={it.label} it={it} onClick={() => open(it)} />)}
              </div>
            ))
          )}
        </>
      )}
    </div>
  );
}
