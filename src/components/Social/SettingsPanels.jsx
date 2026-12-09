import { useEffect, useState } from 'react';
import supabase from '../../lib/supabase';
import { getLinks, clearLinks, getPref, getUsage, setPref } from '../../lib/prefs';
import { LANGUAGES } from '../../lib/omegia-i18n';

const LEGAL = {
  'Conditions de service': [
    'En utilisant OMEGIA, tu acceptes de respecter ces conditions. Version provisoire : elle sera précisée avant le lancement public.',
    'Tu es responsable de ce que tu publies. Il est interdit de publier du contenu illégal, haineux, violent, sexuel impliquant des mineurs, ou de harceler d’autres personnes.',
    'Tu ne dois pas usurper l’identité d’une autre personne ni utiliser OMEGIA pour tromper ou arnaquer.',
    'OMEGIA peut retirer un contenu ou suspendre un compte qui ne respecte pas ces règles.',
    'L’abonnement Premium est payé par Mobile Money et activé après vérification du paiement.',
  ],
  'Politique de confidentialité': [
    'OMEGIA conserve les informations nécessaires au fonctionnement de l’application : profil, publications, messages, statuts, réels et réglages.',
    'Tu peux télécharger tes informations depuis Paramètres → Comment gérer vos informations.',
    'Tu choisis qui peut te trouver, t’écrire et voir tes stories dans Paramètres → Audience et visibilité.',
    'Tes informations ne sont pas vendues. Les publicités affichées dans OMEGIA sont celles des annonceurs de la plateforme.',
    'Pour supprimer ton compte ou tes données, contacte l’assistance depuis le menu.',
  ],
  'Politique d’utilisation des cookies': [
    'OMEGIA utilise le stockage de ton appareil pour garder ta session ouverte, ton thème, tes réglages et tes brouillons.',
    'Ces données restent sur ton téléphone ou ton navigateur. Tu peux les effacer en vidant les données de l’application.',
  ],
  'Standards de la communauté': [
    'Respecte les autres : pas d’insultes, de menaces ni de harcèlement.',
    'Pas de contenu violent, choquant ou sexuel explicite.',
    'Pas de fausses informations dangereuses ni d’arnaques.',
    'Respecte les droits d’auteur : ne publie que ce que tu as le droit de partager.',
    'Signale tout contenu qui enfreint ces règles avec le bouton « Signaler » : l’équipe l’examine.',
  ],
};

function Switch({ k, label, hint, d = false }) {
  const [v, setV] = useState(getPref(k, d));
  return (
    <label className='flex items-center justify-between gap-3 px-4 py-3.5'>
      <span>
        <span className='block text-[15px] text-white'>{label}</span>
        {hint && <span className='block text-xs text-slate-500'>{hint}</span>}
      </span>
      <input type='checkbox' checked={!!v} onChange={(e) => { setV(e.target.checked); setPref(k, e.target.checked); if (k === 'eyeReminders') window.OmegiaNative?.setRemindersEnabled?.(e.target.checked); }} className='w-5 h-5 accent-purple-600 flex-shrink-0' />
    </label>
  );
}

function Pick({ k, label, options, d }) {
  const [v, setV] = useState(getPref(k, d));
  return (
    <label className='flex items-center justify-between gap-3 px-4 py-3.5'>
      <span className='text-[15px] text-white'>{label}</span>
      <select value={v} onChange={(e) => { const x = isNaN(Number(e.target.value)) ? e.target.value : Number(e.target.value); setV(e.target.value); setPref(k, x); }} className='bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white'>
        {options.map(([o, l]) => <option key={o} value={o}>{l}</option>)}
      </select>
    </label>
  );
}

const Box = ({ children, note }) => (
  <div>
    <div className='divide-y divide-slate-800 border-y border-slate-800'>{children}</div>
    {note && <p className='px-4 pt-3 text-xs text-slate-500'>{note}</p>}
  </div>
);

const Info = ({ children }) => <div className='px-4 py-4 text-sm text-slate-300 space-y-3'>{children}</div>;
const Btn = ({ onClick, children, tone = 'bg-slate-800 text-white' }) => <button type='button' onClick={onClick} className={'w-full py-3 rounded-xl text-sm font-bold ' + tone}>{children}</button>;
const SAVED = 'Réglages enregistrés sur cet appareil.';
const fmtMin = (s) => (s >= 3600 ? Math.floor(s / 3600) + ' h ' + Math.round((s % 3600) / 60) + ' min' : Math.round(s / 60) + ' min');

function TimePanel() {
  const u = getUsage();
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    days.push([['D', 'L', 'M', 'M', 'J', 'V', 'S'][d.getDay()], u[key] || 0]);
  }
  const max = Math.max(60, ...days.map((x) => x[1]));
  const avg = days.reduce((a, x) => a + x[1], 0) / 7;
  return (
    <div>
      <div className='px-4 py-4'>
        <div className='text-sm text-slate-400'>Temps moyen par jour (7 derniers jours)</div>
        <div className='text-2xl font-bold text-white mt-1'>{fmtMin(avg)}</div>
        <div className='flex items-end gap-2 h-28 mt-4'>
          {days.map(([l, s], i) => (
            <div key={i} className='flex-1 flex flex-col items-center justify-end h-full gap-1'>
              <div className='w-full rounded-t bg-purple-500' style={{ height: Math.max(3, (s / max) * 100) + '%' }} />
              <span className='text-[10px] text-slate-500'>{l}</span>
            </div>
          ))}
        </div>
        <p className='text-xs text-slate-500 mt-3'>Mesuré sur cet appareil, quand l’application est ouverte.</p>
      </div>
      <Box>
        <Pick k='dailyLimit' label='Limite quotidienne' d={0} options={[[0, 'Désactivée'], [15, '15 min'], [30, '30 min'], [60, '1 h'], [120, '2 h'], [180, '3 h']]} />
      </Box>
      <p className='px-4 pt-3 text-xs text-slate-500'>Une fois la limite atteinte, OMEGIA te le rappelle.</p>
    </div>
  );
}

function ActivityPanel({ me }) {
  const [tab, setTab] = useState('posts');
  const [rows, setRows] = useState(null);
  const T = { posts: ['posts', 'author_id', 'Publications'], comments: ['post_comments', 'author_id', 'Commentaires'], reels: ['reel_comments', 'author_id', 'Commentaires de réels'] };
  const load = async () => {
    setRows(null);
    const [table, col] = T[tab];
    const { data } = await supabase.from(table).select('id,body,created_at').eq(col, me).order('created_at', { ascending: false }).limit(40);
    setRows(data || []);
  };
  useEffect(() => { load(); }, [tab]);
  const del = async (id) => {
    if (!window.confirm('Supprimer définitivement ?')) return;
    await supabase.from(T[tab][0]).delete().eq('id', id);
    load();
  };
  return (
    <div>
      <div className='flex gap-2 px-4 pb-3 overflow-x-auto'>
        {Object.entries(T).map(([k, v]) => <button key={k} type='button' onClick={() => setTab(k)} className={'px-3 py-1.5 rounded-full text-xs font-semibold flex-shrink-0 ' + (tab === k ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-300')}>{v[2]}</button>)}
      </div>
      {rows === null ? <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div> : rows.length === 0 ? <div className='px-4 py-8 text-center text-sm text-slate-400'>Aucune activité ici.</div> : (
        <div className='divide-y divide-slate-800 border-y border-slate-800'>
          {rows.map((r) => (
            <div key={r.id} className='flex items-start gap-3 px-4 py-3'>
              <div className='flex-1 min-w-0'>
                <div className='text-[15px] text-white break-words'>{r.body || '(média sans texte)'}</div>
                <div className='text-[11px] text-slate-500 mt-0.5'>{new Date(r.created_at).toLocaleString('fr-FR')}</div>
              </div>
              <button type='button' onClick={() => del(r.id)} className='px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-bold text-red-300'>Supprimer</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PermsPanel() {
  const [st, setSt] = useState({});
  const names = [['camera', 'Caméra'], ['microphone', 'Micro'], ['geolocation', 'Localisation'], ['notifications', 'Notifications']];
  useEffect(() => {
    names.forEach(async ([n]) => {
      try {
        const r = await navigator.permissions.query({ name: n });
        setSt((s) => ({ ...s, [n]: r.state }));
      } catch (e) { setSt((s) => ({ ...s, [n]: 'unknown' })); }
    });
  }, []);
  const L = { granted: 'Autorisé', denied: 'Refusé', prompt: 'Demandé à chaque fois', unknown: 'Non disponible' };
  return (
    <div>
      <Box note='Pour modifier une autorisation, ouvre les réglages de ton téléphone → Applications → OMEGIA → Autorisations.'>
        {names.map(([n, l]) => (
          <div key={n} className='flex items-center justify-between px-4 py-3.5'>
            <span className='text-[15px] text-white'>{l}</span>
            <span className={'text-xs font-semibold ' + (st[n] === 'granted' ? 'text-emerald-400' : st[n] === 'denied' ? 'text-red-300' : 'text-slate-400')}>{L[st[n]] || '…'}</span>
          </div>
        ))}
      </Box>
    </div>
  );
}

function InfoPanel({ me, onNavigate }) {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const exportAll = async () => {
    setBusy(true);
    setMsg('');
    try {
      const q = async (t, col, sel = '*') => (await supabase.from(t).select(sel).eq(col, me).limit(2000)).data || [];
      const out = {
        exporte_le: new Date().toISOString(),
        profil: (await supabase.from('profiles').select('*').eq('id', me).maybeSingle()).data,
        publications: await q('posts', 'author_id'),
        commentaires: await q('post_comments', 'author_id'),
        reels: await q('reels', 'author_id'),
        commentaires_reels: await q('reel_comments', 'author_id'),
        statuts: await q('statuses', 'author_id'),
        stories: await q('stories', 'author_id'),
      };
      const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
      const file = new File([blob], 'mes-informations-omegia.json', { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Mes informations OMEGIA' });
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      setMsg('Fichier prêt ✅');
    } catch (e) {
      if (e && e.name !== 'AbortError') setMsg('Impossible : ' + (e.message || e));
    } finally { setBusy(false); }
  };
  return (
    <Info>
      <p>Tu peux récupérer une copie de tes informations (profil, publications, commentaires, réels, statuts, stories) dans un fichier.</p>
      <Btn onClick={exportAll} tone='bg-gradient-to-r from-purple-600 to-indigo-600 text-white'>{busy ? 'Préparation…' : 'Télécharger mes informations'}</Btn>
      {msg && <div className='text-xs text-cyan-300'>{msg}</div>}
      <p className='pt-2'>Pour supprimer ton compte ou tes données, contacte l’assistance.</p>
      <Btn onClick={() => onNavigate && onNavigate('support')}>Contacter l’assistance</Btn>
    </Info>
  );
}

function PaymentsPanel({ me }) {
  const [rows, setRows] = useState(null);
  useEffect(() => { supabase.from('premium_requests').select('*').eq('user_id', me).order('created_at', { ascending: false }).limit(30).then(({ data }) => setRows(data || [])); }, [me]);
  const S = { pending: 'En attente', approved: 'Validé', rejected: 'Refusé' };
  if (rows === null) return <div className='text-center text-xs text-slate-500 py-8'>Chargement…</div>;
  if (!rows.length) return <div className='px-4 py-8 text-center text-sm text-slate-400'>Aucun paiement pour le moment.</div>;
  return (
    <div className='divide-y divide-slate-800 border-y border-slate-800'>
      {rows.map((r) => (
        <div key={r.id} className='px-4 py-3'>
          <div className='flex justify-between text-[15px] text-white'><span>Premium · {r.months} mois</span><span>{r.amount} FCFA</span></div>
          <div className='text-xs text-slate-500'>{new Date(r.created_at).toLocaleDateString('fr-FR')} · {r.operator || ''} · <span className='text-slate-300'>{S[r.status] || r.status}</span></div>
        </div>
      ))}
    </div>
  );
}

function LinksPanel() {
  const [l, setL] = useState(getLinks());
  if (!l.length) return <div className='px-4 py-8 text-center text-sm text-slate-400'>Les liens que tu ouvres depuis OMEGIA apparaîtront ici.</div>;
  return (
    <div>
      <div className='divide-y divide-slate-800 border-y border-slate-800'>
        {l.map((x, i) => (
          <a key={i} href={x.url} target='_blank' rel='noreferrer' className='block px-4 py-3'>
            <div className='text-[14px] text-sky-300 truncate'>{x.url}</div>
            <div className='text-[11px] text-slate-500'>{new Date(x.t).toLocaleString('fr-FR')}</div>
          </a>
        ))}
      </div>
      <div className='px-4 pt-3'><Btn onClick={() => { clearLinks(); setL([]); }}>Effacer l’historique</Btn></div>
    </div>
  );
}

function DevicePanel() {
  const ua = navigator.userAgent || '';
  const name = /Android/i.test(ua) ? 'Téléphone Android' : /iPhone|iPad/i.test(ua) ? 'iPhone / iPad' : 'Ordinateur';
  return (
    <div>
      <Box note='Pour déconnecter un appareil que tu ne reconnais pas, change ton mot de passe dans Compte OMEGIA.'>
        <div className='px-4 py-3.5'>
          <div className='text-[15px] text-white'>{name} · cet appareil</div>
          <div className='text-xs text-emerald-400'>Connecté maintenant</div>
        </div>
      </Box>
    </div>
  );
}

function LanguagePanel() {
 const [lang,setLang]=useState(getPref('language','fr')); const [region,setRegion]=useState(getPref('region','BJ'));
 return <Box note='Le choix est mémorisé sur cet appareil. La traduction des écrans sera étendue progressivement.'><div className='px-4 py-3'><label className='block text-sm text-white mb-2'>Langue de l’application</label><select value={lang} onChange={e=>{setLang(e.target.value);setPref('language',e.target.value);document.documentElement.lang=e.target.value;document.documentElement.dir=e.target.value==='ar'?'rtl':'ltr';window.dispatchEvent(new CustomEvent('omegia:language',{detail:e.target.value}));}} className='w-full rounded-xl border border-slate-700 bg-slate-950 text-white p-3'>{LANGUAGES.map(x=><option key={x.code} value={x.code}>{x.native} — {x.label}</option>)}</select></div><div className='px-4 py-3'><label className='block text-sm text-white mb-2'>Région</label><select value={region} onChange={e=>{setRegion(e.target.value);setPref('region',e.target.value)}} className='w-full rounded-xl border border-slate-700 bg-slate-950 text-white p-3'><option value='BJ'>Bénin</option><option value='TG'>Togo</option><option value='NG'>Nigeria</option><option value='FR'>France</option><option value='US'>États-Unis</option><option value='JP'>Japon</option><option value='CN'>Chine</option></select></div></Box>;
}
const ICON_CHOICES=[['omega','Ω Classique','Ω','#25134c'],['eye','Œil cosmique','◉','#21145b'],['blue','Œil bleu','◉','#063c68'],['red','Œil rouge','◉','#5b101c'],['skeleton','Squelette','☠','#242424'],['gold','Ω Doré','Ω','#594014']];
function IconPanel(){const [selected,setSelected]=useState(getPref('appIcon','omega'));const [msg,setMsg]=useState('');return <div><Info><p>Choisis l’icône qui apparaîtra sur l’écran d’accueil Android.</p></Info><div className='grid grid-cols-2 gap-3 p-4'>{ICON_CHOICES.map(([id,name,glyph,bg])=><button key={id} onClick={()=>{setSelected(id);setPref('appIcon',id);const ok=window.OmegiaNative?.setLauncherIcon?.(id);setMsg(ok?'Icône Android modifiée.':'Choix mémorisé ; le changement natif sera disponible dans l’APK Android compatible.');}} className={'rounded-xl border p-3 '+(selected===id?'border-purple-400 bg-purple-950/40':'border-slate-700 bg-slate-900')}><span className='mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-2xl text-4xl text-white' style={{background:bg}}>{glyph}</span><span className='text-sm text-white'>{name}</span></button>)}</div>{msg&&<Info><p>{msg}</p></Info>}</div>}
function EyeReminderPanel(){const [time,setTime]=useState(getPref('eyeReminderTime','09:00'));return <Box note='Les rappels dépendent de l’autorisation de notification Android. Maximum un rappel par jour après 24 h sans activité.'><Switch k='eyeReminders' d label='Activer les rappels de l’œil' hint='L’œil te rappelle de revenir sur OMEGIA.'/><div className='px-4 py-3'><label className='block text-sm text-white mb-2'>Heure du rappel</label><input type='time' value={time} onChange={e=>{setTime(e.target.value);setPref('eyeReminderTime',e.target.value);window.OmegiaNative?.setReminderTime?.(e.target.value)}} className='rounded-lg border border-slate-700 bg-slate-950 p-2 text-white'/></div></Box>;}

const BODIES = {
  'Préférences en matière de contenu': ({ onNavigate }) => (
    <div>
      <Box note={SAVED}>
        <Switch k='showPolitical' d label='Contenu politique' hint='Voir les contenus politiques dans le fil.' />
        <Switch k='showSensitive' label='Contenu sensible' hint='Voir les contenus pouvant choquer.' />
      </Box>
      <div className='px-4 pt-4'><Btn onClick={() => onNavigate && onNavigate('friends')}>Gérer mes ami(e)s</Btn></div>
    </div>
  ),
  'Préférences des réactions': () => (
    <Box note={SAVED}>
      <Switch k='hideCountsOthers' label='Masquer le nombre de réactions' hint='Sur les publications et reels des autres personnes.' />
      <Switch k='hideCountsMine' label='Sur mes publications et reels' hint='Les autres ne verront pas le nombre total de réactions.' />
    </Box>
  ),
  Notifications: () => (
    <div>
      <Info><p>Choisis ce qui t’intéresse. Les notifications sur le téléphone (push) arrivent bientôt.</p></Info>
      <Box note={SAVED}>
        {[['nAmis', 'Actualités des amis'], ['nInvit', 'Invitations'], ['nSuggest', 'Vous connaissez peut-être'], ['nAnniv', 'Anniversaires'], ['nGroupes', 'Groupes'], ['nReels', 'Reels'], ['nEvents', 'Évènements'], ['nPages', 'Pages que vous gérez'], ['nShop', 'African Shop']].map(([k, l]) => <Switch key={k} k={k} d label={l} />)}
      </Box>
    </div>
  ),
  Accessibilité: () => (
    <Box note='S’applique tout de suite à toute l’application.'>
      <Pick k='textSize' label='Taille du texte' d='normal' options={[['normal', 'Normale'], ['large', 'Grande'], ['xlarge', 'Très grande']]} />
      <Switch k='reduceMotion' label='Réduire les animations' hint='Moins de mouvements à l’écran.' />
    </Box>
  ),
  'Barre d’onglets': () => <Info><p>La barre du bas d’OMEGIA contient : Messages, Statuts, Fil d’actualité, Groupes et pages, et Menu. La personnalisation de l’ordre arrivera bientôt.</p></Info>,
  'Contenu multimédia': () => (
    <Box note={SAVED}>
      <Pick k='autoplay' label='Lecture automatique des vidéos' d='always' options={[['always', 'Données mobiles et Wi-Fi'], ['wifi', 'Wi-Fi uniquement'], ['never', 'Jamais']]} />
      <Switch k='reelsSound' d label='Son au démarrage des reels' />
      <Pick k='uploadQuality' label='Qualité des envois' d='auto' options={[['auto', 'Automatique'], ['high', 'Haute'], ['low', 'Économique']]} />
    </Box>
  ),
  'Visionnage hors ligne': ({ onNavigate }) => (
    <Info>
      <p>Retrouve tes vidéos et publications enregistrées dans « Enregistrements ». Dans un reel, touche Partager puis Télécharger pour garder une vidéo sur ton téléphone.</p>
      <Btn onClick={() => onNavigate && onNavigate('saved')}>Ouvrir mes enregistrements</Btn>
    </Info>
  ),
  'Gestion du temps': () => <TimePanel />,
  Navigateur: () => (
    <Box note={SAVED}>
      <Switch k='inAppBrowser' d label='Ouvrir les liens dans l’application' />
      <Switch k='smartBrowsing' d label='Navigation améliorée' hint='Mémoriser l’historique des liens ouverts.' />
    </Box>
  ),
  'Suggestions de partage depuis la pellicule': () => (
    <Box note={SAVED}>
      <Switch k='cameraRollSuggest' label='Suggérer des photos à partager' hint='Proposer tes dernières photos au moment de publier.' />
    </Box>
  ),
  'Accès anticipé aux fonctionnalités': () => (
    <div>
      <Info><p>Quand cette option est activée, tu testes les nouveautés d’OMEGIA avant leur sortie. Elles peuvent être instables.</p></Info>
      <Box note={SAVED}><Switch k='earlyAccess' label='Rejoindre le programme bêta' /></Box>
    </div>
  ),
  'Mode professionnel': () => (
    <div>
      <Info><p>Le mode professionnel est fait pour les créateurs et les entreprises : statistiques, publicités et outils pour grandir. Retrouve-les dans « Tableau de bord » et « Espace Pubs ».</p></Info>
      <Box note={SAVED}><Switch k='proMode' label='Activer le mode professionnel' /></Box>
    </div>
  ),
  'Centre familial': () => (
    <Info>
      <p>Des conseils pour utiliser OMEGIA en famille :</p>
      <p>• Verrouille ton profil pour que seuls tes amis voient tes publications.</p>
      <p>• Choisis qui peut t’écrire dans « Comment les autres peuvent vous trouver ».</p>
      <p>• Bloque ou signale toute personne qui te dérange.</p>
      <p>• Parle avec tes enfants de ce qu’ils partagent en ligne.</p>
    </Info>
  ),
  'Followers et contenu public': () => (
    <Box note={SAVED}>
      <Pick k='whoFollows' label='Qui peut te suivre' d='everyone' options={[['everyone', 'Tout le monde'], ['friends', 'Mes amis']]} />
      <Switch k='publicComments' d label='Commentaires sur mes contenus publics' />
    </Box>
  ),
  'Profil et identification': () => (
    <Box note={SAVED}>
      <Switch k='allowTags' d label='Autoriser à m’identifier' />
      <Switch k='reviewTags' label='Examiner les identifications avant publication' />
    </Box>
  ),
  'Statut En ligne': () => (
    <Box note={SAVED}>
      <Switch k='showOnline' d label='Indiquer quand tu es en ligne' hint='Quand c’est désactivé, tu ne vois pas non plus qui est en ligne.' />
    </Box>
  ),
  'Historique d’activité': ({ me }) => <ActivityPanel me={me} />,
  'Autorisations de l’appareil': () => <PermsPanel />,
  'Applications et sites Web': () => <Info><p>Aucune application ni aucun site n’est connecté à ton compte OMEGIA.</p></Info>,
  'Intégrations professionnelles': () => <Info><p>Aucune intégration professionnelle n’a accès à ton compte.</p></Info>,
  'Comment gérer vos informations': (p) => <InfoPanel {...p} />,
  'Demandes d’appareils': () => <DevicePanel />,
  'Commandes et paiements': ({ me }) => <PaymentsPanel me={me} />,
  'Historique des liens': () => <LinksPanel />,
  'Langue et région': () => <LanguagePanel />,
  'Icône de l’application': () => <IconPanel />,
  'Rappels de l’œil OMEGIA': () => <EyeReminderPanel />,
  'Utilisation de données mobiles': () => (
    <Box note='Ces réglages sont enregistrés sur cet appareil. La compression et la qualité choisie s’appliquent aux fonctions qui les prennent en charge.'>
      <Switch k='dataSaver' label='Économiseur de données' hint='Active le profil léger pour les connexions mobiles.' />
      <Pick k='videoQuality' label='Qualité vidéo' d='auto' options={[['auto', 'Automatique'], ['low', 'Faible — économie'], ['medium', 'Moyenne'], ['high', 'Élevée']]} />
      <Pick k='autoplay' label='Lecture automatique' d='never' options={[['never', 'Désactivée'], ['wifi', 'Wi-Fi uniquement'], ['always', 'Toujours']]} />
      <Switch k='compressImages' d label='Compresser les images avant envoi' hint='Réduit la taille des photos envoyées.' />
      <Switch k='wifiOnlyDownloads' label='Téléchargements en Wi-Fi uniquement' hint='Évite les téléchargements de médias sur données mobiles.' />
      <Switch k='reduceMotion' label='Réduire les animations' hint='Moins d’effets animés et de chargements visuels.' />
    </Box>
  ),
};

Object.keys(LEGAL).forEach((k) => {
  BODIES[k] = () => <Info>{LEGAL[k].map((t, i) => <p key={i}>{t}</p>)}</Info>;
});

export const LABEL_PANEL = new Set(Object.keys(BODIES));

export function PanelBody({ label, me, onNavigate }) {
  const B = BODIES[label];
  return B ? <B me={me} onNavigate={onNavigate} /> : <div className='px-4 py-10 text-center text-sm text-slate-400'>Cette option arrive bientôt dans OMEGIA.</div>;
}
