import { useEffect, useRef, useState } from 'react';
import { Briefcase, Cake, Camera, Crown, Flower2, GraduationCap, Heart, House, Link2, MapPin, MessageSquare, Pencil, Phone, Share2, Shapes, ShieldCheck, Sparkles, UserCheck, UserPlus } from 'lucide-react';
import PostCard from '../Feed/PostCard';
import CreatePostModal from '../Feed/CreatePostModal';
import supabase from '../../lib/supabase';
import { avatarUrl, fullName, uploadMedia } from '../../lib/utils';

const inputCls = 'w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500';

const REL = { single: 'Célibataire', couple: 'En couple', engaged: 'Fiancé(e)', married: 'Marié(e)', complicated: 'C’est compliqué', widowed: 'Veuf / veuve' };

// Signe du zodiaque d'après la date de naissance (AAAA-MM-JJ).
const SIGN_ENDS = [[19, 'Capricorne ♑'], [18, 'Verseau ♒'], [20, 'Poissons ♓'], [19, 'Bélier ♈'], [20, 'Taureau ♉'], [20, 'Gémeaux ♊'], [22, 'Cancer ♋'], [22, 'Lion ♌'], [22, 'Vierge ♍'], [22, 'Balance ♎'], [21, 'Scorpion ♏'], [21, 'Sagittaire ♐']];
const zodiac = (iso) => {
  const [, m, d] = String(iso || '').split('-').map(Number);
  if (!m || !d || m > 12) return null;
  if (d <= SIGN_ENDS[m - 1][0]) return SIGN_ENDS[m - 1][1];
  return m === 12 ? 'Capricorne ♑' : SIGN_ENDS[m][1];
};
const fmtDate = (iso) => {
  const d = new Date(iso + 'T00:00:00');
  return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};
const words = (s) => (s || '').split(/[,;\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 30);

const social = (kind, v) => {
  const s = (v || '').trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  const h = s.replace(/^@/, '');
  if (kind === 'facebook_url') return 'https://facebook.com/' + h;
  if (kind === 'instagram_url') return 'https://instagram.com/' + h;
  if (kind === 'tiktok_url') return 'https://tiktok.com/@' + h;
  return null;
};

export default function ProfilePage({ profile, currentUser, posts, onChanged, onStartChat, onSaved, onOpenProfile, friendIds = [] }) {
  const me = currentUser?.id;
  const isSelf = profile?.id === me;
  const isFriend = !!profile && friendIds.includes(profile.id);
  const [tab, setTab] = useState('all');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [pending, setPending] = useState(null);
  const [friends, setFriends] = useState([]);
  const [composer, setComposer] = useState(false);
  const [more, setMore] = useState({});
  const coverRef = useRef(null);
  const avatarRef = useRef(null);
  const fkey = friendIds.join(',');

  useEffect(() => {
    setTab('all');
    setMsg('');
  }, [profile?.id]);

  useEffect(() => {
    if (!profile?.id || !me || isSelf) { setPending(null); return; }
    const pid = profile.id;
    supabase.from('friend_requests').select('sender_id,status').eq('status', 'pending')
      .or(`and(sender_id.eq.${me},recipient_id.eq.${pid}),and(sender_id.eq.${pid},recipient_id.eq.${me})`)
      .then(({ data }) => {
        const r = (data || [])[0];
        setPending(!r ? null : r.sender_id === me ? 'sent' : 'received');
      });
  }, [profile?.id, isFriend]);

  useEffect(() => {
    if (!isSelf || (tab !== 'friends' && tab !== 'all')) return;
    if (!friendIds.length) { setFriends([]); return; }
    supabase.from('profiles').select('*').in('id', friendIds.slice(0, 100)).then(({ data }) => setFriends(data || []));
  }, [tab, fkey, isSelf]);

  if (!profile) return null;

  const startEdit = () => {
    setForm({
      first_name: profile.first_name || '',
      last_name: profile.last_name || '',
      username: profile.username || '',
      bio: profile.bio || '',
      whatsapp: profile.whatsapp || '',
      facebook_url: profile.facebook_url || '',
      instagram_url: profile.instagram_url || '',
      tiktok_url: profile.tiktok_url || '',
      location: profile.location || '',
      work: profile.work || '',
      school: profile.school || '',
      birth_date: profile.birth_date || '',
      hometown: profile.hometown || '',
      relationship: profile.relationship || '',
      hobbies: profile.hobbies || '',
      interests: profile.interests || '',
    });
    setMsg('');
    setEditing(true);
  };

  const clean = (v, n) => (v || '').trim().slice(0, n) || null;

  const save = async () => {
    setBusy(true);
    setMsg('');
    try {
      const username = (form.username || '').trim().toLowerCase();
      if (username && !/^[a-z0-9_]{3,30}$/.test(username)) throw new Error('Pseudonyme : 3 à 30 lettres minuscules, chiffres ou _.');
      if (form.birth_date && (form.birth_date < '1900-01-01' || form.birth_date > new Date().toISOString().slice(0, 10))) throw new Error('Date de naissance invalide.');
      const patch = {
        first_name: form.first_name.trim().slice(0, 50),
        last_name: form.last_name.trim().slice(0, 50),
        username: username || null,
        bio: (form.bio || '').trim().slice(0, 500),
        whatsapp: clean(form.whatsapp, 30),
        facebook_url: clean(form.facebook_url, 200),
        instagram_url: clean(form.instagram_url, 200),
        tiktok_url: clean(form.tiktok_url, 200),
        location: clean(form.location, 100),
        work: clean(form.work, 100),
        school: clean(form.school, 100),
        updated_at: new Date().toISOString(),
      };
      const extra = {
        birth_date: form.birth_date || null,
        hometown: clean(form.hometown, 100),
        relationship: REL[form.relationship] ? form.relationship : null,
        hobbies: clean(form.hobbies, 300),
        interests: clean(form.interests, 300),
      };
      let { error } = await supabase.from('profiles').update({ ...patch, ...extra }).eq('id', me);
      let note = '';
      if (error && /column|schema cache|permission/i.test(error.message || '')) {
        // Base pas encore mise à jour (supabase/profil_apropos.sql) : on enregistre au moins les infos habituelles.
        ({ error } = await supabase.from('profiles').update(patch).eq('id', me));
        note = 'Infos enregistrées, mais les nouveaux champs (naissance, situation, hobbies…) ne seront actifs qu’après la mise à jour de la base.';
      }
      if (error) throw error;
      setEditing(false);
      setMsg(note);
      onSaved && onSaved();
    } catch (ex) {
      setMsg(/duplicate|unique/i.test(ex.message || '') ? 'Ce pseudonyme est déjà pris.' : ex.message || 'Enregistrement impossible.');
    } finally {
      setBusy(false);
    }
  };

  // Changement direct de la photo de profil ou de couverture.
  const changeImage = async (kind, file) => {
    if (!file) return;
    setMsg('Envoi de la photo…');
    try {
      const url = await uploadMedia(file, kind === 'cover' ? 'covers' : 'avatars', me);
      const { error } = await supabase.from('profiles').update({ [kind === 'cover' ? 'cover_url' : 'avatar_url']: url, updated_at: new Date().toISOString() }).eq('id', me);
      if (error) throw error;
      setMsg('');
      onSaved && onSaved();
    } catch (ex) {
      setMsg('Photo refusée : ' + (ex.message || ex));
    }
  };

  const addFriend = async () => {
    const { error } = await supabase.from('friend_requests').insert({ recipient_id: profile.id });
    if (error) setMsg(/duplicate|unique/i.test(error.message) ? 'Invitation déjà envoyée.' : error.message);
    else { setPending('sent'); setMsg(''); }
  };

  const acceptFriend = async () => {
    const { error } = await supabase.from('friend_requests').update({ status: 'accepted' }).eq('sender_id', profile.id).eq('recipient_id', me).eq('status', 'pending');
    if (error) setMsg(error.message);
    else { setPending(null); onChanged && onChanged(); }
  };

  const share = async () => {
    const text = `${fullName(profile)}${profile.username ? ' (@' + profile.username + ')' : ''} sur OMEGIA`;
    try {
      if (navigator.share) await navigator.share({ text });
      else if (navigator.clipboard) await navigator.clipboard.writeText(text);
    } catch (e) { /* partage annulé */ }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const mine = (posts || []).filter((p) => p.author_id === profile.id);
  const photos = mine.filter((p) => p.media_url && p.media_type !== 'video');
  const videos = mine.filter((p) => p.media_url && p.media_type === 'video');
  const likes = mine.reduce((n, p) => n + (p.reactions || []).length, 0);
  const wa = (profile.whatsapp || '').replace(/\D/g, '');
  const links = [
    wa.length >= 8 && { k: 'wa', label: 'WhatsApp', href: 'https://wa.me/' + wa },
    social('facebook_url', profile.facebook_url) && { k: 'fb', label: 'Facebook', href: social('facebook_url', profile.facebook_url) },
    social('instagram_url', profile.instagram_url) && { k: 'ig', label: 'Instagram', href: social('instagram_url', profile.instagram_url) },
    social('tiktok_url', profile.tiktok_url) && { k: 'tt', label: 'TikTok', href: social('tiktok_url', profile.tiktok_url) },
  ].filter(Boolean);

  const tabs = [
    ['all', 'Tous'],
    ['videos', 'Reels'],
    ['photos', 'Photos'],
    ...(isSelf ? [['friends', 'Ami(e)s']] : []),
  ];

  const bold = (t) => <b className='text-white'>{t}</b>;
  const moreList = (key, label, text) => {
    const a = words(text);
    const shown = more[key] ? a : a.slice(0, 2);
    const rest = a.length - shown.length;
    return (
      <>
        {label} {shown.join(', ')}
        {rest > 0 && <> et <button type='button' onClick={() => setMore({ ...more, [key]: true })} className='text-cyan-300'>{rest} de plus</button></>}
      </>
    );
  };
  const sign = zodiac(profile.birth_date);
  const glance = [
    profile.location && { k: 'loc', Icon: MapPin, node: <>Habite à {bold(profile.location)}</> },
    profile.hometown && { k: 'home', Icon: House, node: <>De {bold(profile.hometown)}</> },
    profile.birth_date && fmtDate(profile.birth_date) && { k: 'bd', Icon: Cake, node: <>Né(e) le {fmtDate(profile.birth_date)}</> },
    sign && { k: 'sign', Icon: Sparkles, node: <>Signe : {bold(sign)}</> },
    REL[profile.relationship] && { k: 'rel', Icon: Heart, node: bold(REL[profile.relationship]) },
    profile.school && { k: 'school', Icon: GraduationCap, node: <>A étudié à {bold(profile.school)}</> },
    profile.work && { k: 'work', Icon: Briefcase, node: <>Profession : {bold(profile.work)}</> },
    words(profile.hobbies).length > 0 && { k: 'hob', Icon: Flower2, node: moreList('hob', 'Aime', profile.hobbies) },
    words(profile.interests).length > 0 && { k: 'int', Icon: Shapes, node: moreList('int', 'Intéressé(e) par', profile.interests) },
  ].filter(Boolean);

  const empty = (t) => <div className='text-center py-10 bg-slate-900/50 rounded-2xl border border-slate-800 text-xs text-slate-500'>{t}</div>;

  return (
    <div className='max-w-2xl mx-auto space-y-4 pb-16 text-slate-100'>
      <div className='bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl'>
        <div className='relative h-44 bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900'>
          {profile.cover_url && <img src={profile.cover_url} alt='' className='w-full h-full object-cover' />}
          <div className='absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent' />
          {isSelf && (
            <>
              <button type='button' onClick={() => coverRef.current?.click()} className='absolute top-3 right-3 flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-black/50 text-[11px] font-semibold'>
                <Camera className='w-3.5 h-3.5' /><span>Couverture</span>
              </button>
              <input ref={coverRef} type='file' accept='image/*' className='hidden' onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; changeImage('cover', f); }} />
            </>
          )}
        </div>
        <div className='px-5 pb-5'>
          <div className='-mt-14 flex items-end justify-between'>
            <div className='relative'>
              <div className='p-1 rounded-full bg-gradient-to-tr from-cyan-400 to-purple-500'>
                <img src={avatarUrl(profile)} alt='' className='w-24 h-24 rounded-full object-cover ring-4 ring-slate-900' />
              </div>
              {isSelf && (
                <>
                  <button type='button' onClick={() => avatarRef.current?.click()} className='absolute bottom-0 right-0 p-1.5 rounded-full bg-purple-600 ring-2 ring-slate-900' aria-label='Changer la photo de profil'>
                    <Camera className='w-4 h-4' />
                  </button>
                  <input ref={avatarRef} type='file' accept='image/*' className='hidden' onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; changeImage('avatar', f); }} />
                </>
              )}
            </div>
            <div className='flex items-center gap-4 pb-1 text-center'>
              {isSelf && <div><div className='text-lg font-extrabold'>{friendIds.length}</div><div className='text-[11px] text-slate-400'>Amis</div></div>}
              <div><div className='text-lg font-extrabold'>{mine.length}</div><div className='text-[11px] text-slate-400'>Publications</div></div>
              <div><div className='text-lg font-extrabold'>{likes}</div><div className='text-[11px] text-slate-400'>Réactions</div></div>
            </div>
          </div>

          <div className='mt-3'>
            <h2 className='text-xl font-extrabold text-white flex items-center gap-2'>
              {fullName(profile)}
              {profile.is_admin && <Crown className='w-4 h-4 text-amber-400 fill-amber-400' />}
              {profile.is_verified && !profile.is_admin && <ShieldCheck className='w-4 h-4 text-cyan-400' />}
            </h2>
            {profile.username && <div className='text-xs text-slate-400'>@{profile.username}</div>}
          </div>

          <div className='mt-3 flex items-center gap-2'>
            {isSelf ? (
              <button type='button' onClick={startEdit} className='flex-1 flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-semibold'>
                <Pencil className='w-4 h-4' /><span>Modifier le profil</span>
              </button>
            ) : (
              <>
                {isFriend && (
                  <button type='button' onClick={() => onStartChat && onStartChat(profile.id)} className='flex-1 flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl text-sm font-bold'>
                    <MessageSquare className='w-4 h-4' /><span>Message</span>
                  </button>
                )}
                {isFriend ? (
                  <div className='flex items-center space-x-1.5 px-4 py-2.5 bg-slate-800 rounded-xl text-sm font-semibold'><UserCheck className='w-4 h-4 text-emerald-400' /><span>Amis</span></div>
                ) : pending === 'sent' ? (
                  <div className='flex-1 text-center px-4 py-2.5 bg-slate-800 rounded-xl text-sm font-semibold text-slate-300'>Invitation envoyée</div>
                ) : pending === 'received' ? (
                  <button type='button' onClick={acceptFriend} className='flex-1 flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl text-sm font-bold'><UserCheck className='w-4 h-4' /><span>Accepter l’invitation</span></button>
                ) : (
                  <button type='button' onClick={addFriend} className='flex-1 flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl text-sm font-bold'><UserPlus className='w-4 h-4' /><span>Ajouter en ami</span></button>
                )}
              </>
            )}
            <button type='button' onClick={share} className='p-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl' aria-label='Partager'><Share2 className='w-5 h-5' /></button>
          </div>

          {profile.bio && <p className='text-sm text-slate-300 mt-3 whitespace-pre-line'>{profile.bio}</p>}
          {links.length > 0 && (
            <div className='mt-3 flex flex-wrap gap-2'>
              {links.map((l) => (
                <a key={l.k} href={l.href} target='_blank' rel='noreferrer' className='flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-800 text-xs font-semibold text-cyan-300'>
                  {l.k === 'wa' ? <Phone className='w-3.5 h-3.5' /> : <Link2 className='w-3.5 h-3.5' />}<span>{l.label}</span>
                </a>
              ))}
            </div>
          )}
          {msg && !editing && <div className='mt-3 text-xs text-cyan-300'>{msg}</div>}
        </div>

        <div className='flex gap-2 overflow-x-auto scrollbar-none px-4 py-3 border-t border-slate-800'>
          {tabs.map(([k, label]) => (
            <button key={k} type='button' onClick={() => setTab(k)} className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${tab === k ? 'bg-purple-600/30 text-purple-200' : 'text-slate-400 hover:text-slate-200'}`}>{label}</button>
          ))}
        </div>
      </div>

      {editing && (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in' onClick={() => setEditing(false)}>
          <div className='w-full max-w-md max-h-[90vh] overflow-y-auto bg-slate-900 border border-purple-500/40 rounded-3xl p-5 space-y-3' onClick={(e) => e.stopPropagation()}>
            <h3 className='font-extrabold text-base text-white'>Modifier mon profil</h3>
            <div className='flex gap-2'>
              <input className={inputCls} placeholder='Prénom' value={form.first_name} onChange={set('first_name')} maxLength={50} />
              <input className={inputCls} placeholder='Nom' value={form.last_name} onChange={set('last_name')} maxLength={50} />
            </div>
            <input className={inputCls} placeholder='Pseudonyme (ex : beno_229)' value={form.username} onChange={set('username')} maxLength={30} />
            <textarea className={inputCls + ' resize-none'} rows={3} placeholder='Bio' value={form.bio} onChange={set('bio')} maxLength={500} />
            <input className={inputCls} inputMode='tel' placeholder='Numéro WhatsApp (+229…) — visible sur ton profil' value={form.whatsapp} onChange={set('whatsapp')} maxLength={30} />
            <input className={inputCls} placeholder='Facebook (lien ou nom)' value={form.facebook_url} onChange={set('facebook_url')} maxLength={200} />
            <input className={inputCls} placeholder='TikTok (lien ou @nom)' value={form.tiktok_url} onChange={set('tiktok_url')} maxLength={200} />
            <input className={inputCls} placeholder='Instagram (lien ou @nom)' value={form.instagram_url} onChange={set('instagram_url')} maxLength={200} />
            <input className={inputCls} placeholder='Profession' value={form.work} onChange={set('work')} maxLength={100} />
            <input className={inputCls} placeholder='Où tu habites (ville, pays)' value={form.location} onChange={set('location')} maxLength={100} />
            <input className={inputCls} placeholder='École / université' value={form.school} onChange={set('school')} maxLength={100} />
            <input className={inputCls} placeholder='Ville d’origine (ex : Cotonou)' value={form.hometown} onChange={set('hometown')} maxLength={100} />
            <label className='block text-[11px] text-slate-400'>Date de naissance
              <input type='date' className={inputCls + ' mt-1'} value={form.birth_date} onChange={set('birth_date')} min='1900-01-01' max={new Date().toISOString().slice(0, 10)} />
            </label>
            <p className='text-[11px] text-slate-500 -mt-1'>Ton signe du zodiaque s’affiche automatiquement d’après ta date de naissance.</p>
            <select className={inputCls} value={form.relationship} onChange={set('relationship')}>
              <option value=''>Situation amoureuse (non précisée)</option>
              {Object.entries(REL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input className={inputCls} placeholder='Hobbies / passe-temps (séparés par des virgules)' value={form.hobbies} onChange={set('hobbies')} maxLength={300} />
            <input className={inputCls} placeholder='Centres d’intérêt (séries, films, sports… séparés par des virgules)' value={form.interests} onChange={set('interests')} maxLength={300} />
            <p className='text-[11px] text-slate-500'>Change ta photo de profil et ta couverture avec les boutons 📷 sur ton profil.</p>
            {msg && <div className='p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300'>{msg}</div>}
            <div className='flex justify-end gap-2'>
              <button type='button' onClick={() => setEditing(false)} className='px-4 py-2 bg-slate-800 rounded-xl text-xs font-semibold'>Annuler</button>
              <button type='button' onClick={save} disabled={busy} className='px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-60 rounded-xl text-xs font-bold'>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
            </div>
          </div>
        </div>
      )}

      {tab === 'all' && (
        <div className='space-y-6'>
          <section className='px-1'>
            <div className='flex items-baseline justify-between mb-3'>
              <h3 className='text-xl font-extrabold text-white'>En un coup d’œil</h3>
              {isSelf && <button type='button' onClick={startEdit} className='text-sm font-semibold text-cyan-300'>Modifier</button>}
            </div>
            {glance.length === 0 ? (
              <div className='text-xs text-slate-500'>{isSelf ? 'Ajoute ta ville, ta date de naissance, ta situation, tes hobbies… avec « Modifier le profil ».' : 'Aucune information pour le moment.'}</div>
            ) : (
              <ul className='space-y-4'>
                {glance.map((g) => (
                  <li key={g.k} className='flex items-start gap-3 text-[15px] text-slate-200'>
                    <g.Icon className='w-6 h-6 text-slate-300 flex-shrink-0' />
                    <span className='leading-snug'>{g.node}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {isSelf && friends.length > 0 && (
            <section className='px-1'>
              <div className='flex items-baseline justify-between mb-3'>
                <h3 className='text-xl font-extrabold text-white'>Ami(e)s</h3>
                <button type='button' onClick={() => setTab('friends')} className='text-sm font-semibold text-cyan-300'>Voir tout</button>
              </div>
              <div className='flex gap-3 overflow-x-auto scrollbar-none pb-1'>
                {friends.slice(0, 12).map((f) => (
                  <button key={f.id} type='button' onClick={() => onOpenProfile && onOpenProfile(f)} className='w-20 flex-shrink-0 text-center'>
                    <img src={avatarUrl(f)} alt='' className='w-20 h-20 rounded-full object-cover ring-2 ring-purple-500/60' />
                    <div className='mt-1.5 text-xs text-slate-200 leading-tight line-clamp-2'>{fullName(f)}</div>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className='space-y-3'>
            <h3 className='px-1 text-xl font-extrabold text-white'>Toutes les publications</h3>
            {isSelf && (
              <div className='flex items-center gap-3 px-1'>
                <img src={avatarUrl(profile)} alt='' className='w-10 h-10 rounded-full object-cover' />
                <button type='button' onClick={() => setComposer(true)} className='flex-1 text-left text-slate-300 text-base py-2'>Quoi de neuf ?</button>
              </div>
            )}
            {mine.length === 0 ? empty('Aucune publication pour le moment.') : mine.map((p) => <PostCard key={p.id} post={p} currentUser={currentUser} onChanged={onChanged} onOpenProfile={onOpenProfile} />)}
          </section>
          {isSelf && <CreatePostModal isOpen={composer} onClose={() => setComposer(false)} onCreated={onChanged} currentUser={currentUser} />}
        </div>
      )}
      {tab === 'photos' && (photos.length === 0 ? empty('Aucune photo pour le moment.') : (
        <div className='grid grid-cols-3 gap-1'>
          {photos.map((p) => <a key={p.id} href={p.media_url} target='_blank' rel='noreferrer'><img src={p.media_url} alt='' className='w-full aspect-square object-cover rounded-lg' loading='lazy' /></a>)}
        </div>
      ))}
      {tab === 'videos' && (videos.length === 0 ? empty('Aucune vidéo pour le moment.') : (
        <div className='grid grid-cols-2 gap-2'>
          {videos.map((p) => <video key={p.id} src={p.media_url} controls playsInline className='w-full aspect-video bg-black rounded-lg' />)}
        </div>
      ))}
      {tab === 'friends' && isSelf && (friends.length === 0 ? empty('Pas encore d’amis.') : (
        <div className='bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800 overflow-hidden'>
          {friends.map((f) => (
            <button key={f.id} type='button' onClick={() => onOpenProfile && onOpenProfile(f)} className='w-full flex items-center gap-3 p-3 text-left hover:bg-slate-800'>
              <img src={avatarUrl(f)} alt='' className='w-10 h-10 rounded-full object-cover' />
              <span className='text-sm font-semibold truncate'>{fullName(f)}</span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
