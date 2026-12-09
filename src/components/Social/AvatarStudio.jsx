import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Shuffle } from 'lucide-react';
import supabase from '../../lib/supabase';
import { BGS, CLOTH_COLORS, DEFAULT_AVATAR, EYE_COLORS, HAIR_COLORS, LIP_COLORS, OPTIONS, SKINS, avatarDataUri, cleanAvatar, randomAvatar } from './avatarArt';

const card = 'bg-slate-900 border border-slate-800 rounded-2xl';
const btn = 'px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-sm font-semibold text-white';
const chip = (on) => `px-3 py-1.5 rounded-full text-xs font-semibold border ${on ? 'bg-purple-600 border-purple-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-300'}`;

const TABS = [
  ['visage', 'Visage'],
  ['cheveux', 'Cheveux'],
  ['style', 'Style'],
  ['fond', 'Fond'],
];

const Title = ({ children }) => <h4 className='mt-4 mb-2 text-xs font-bold uppercase tracking-wide text-slate-400'>{children}</h4>;

export function AvatarStudio({ currentUser, onBack }) {
  const [cfg, setCfg] = useState(DEFAULT_AVATAR);
  const [tab, setTab] = useState('visage');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    supabase.from('omegia_avatars').select('config').eq('user_id', currentUser.id).maybeSingle().then(({ data }) => {
      if (data?.config) setCfg(cleanAvatar(data.config));
    });
  }, [currentUser.id]);

  const set = (k, v) => { setMessage(''); setCfg((p) => ({ ...p, [k]: v })); };
  const uri = useMemo(() => avatarDataUri(cfg), [cfg]);

  const save = async () => {
    setBusy(true);
    setMessage('');
    try {
      const clean = cleanAvatar(cfg);
      const { error: e1 } = await supabase.from('omegia_avatars').upsert({ user_id: currentUser.id, config: clean, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
      if (e1) throw e1;
      const { error: e2 } = await supabase.from('profiles').update({ avatar_url: avatarDataUri(clean), updated_at: new Date().toISOString() }).eq('id', currentUser.id);
      if (e2) throw e2;
      setMessage('Avatar enregistré et appliqué au profil.');
    } catch (e) {
      setMessage('Enregistrement impossible : ' + (e.message || e));
    } finally {
      setBusy(false);
    }
  };

  const choices = (label, k) => (
    <div>
      <Title>{label}</Title>
      <div className='flex flex-wrap gap-2'>
        {OPTIONS[k].map(([v, t]) => <button key={v} type='button' onClick={() => set(k, v)} className={chip(cfg[k] === v)}>{t}</button>)}
      </div>
    </div>
  );

  const swatches = (label, k, list) => (
    <div>
      <Title>{label}</Title>
      <div className='flex flex-wrap gap-2'>
        {list.map((c) => (
          <button key={c} type='button' onClick={() => set(k, c)} aria-label={`${label} ${c}`} className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${cfg[k].toLowerCase() === c ? 'border-white' : 'border-slate-700'}`} style={{ background: c }}>
            {cfg[k].toLowerCase() === c && <Check className='w-4 h-4 text-white drop-shadow' />}
          </button>
        ))}
      </div>
    </div>
  );

  const toggle = (label, k) => <button type='button' onClick={() => set(k, !cfg[k])} className={chip(cfg[k])}>{label}</button>;

  return (
    <div className='max-w-3xl mx-auto space-y-4 pb-8 text-slate-100'>
      <header className='flex items-center gap-2'>
        <button onClick={onBack} className='p-2 rounded-xl bg-slate-800' aria-label='Retour'><ArrowLeft size={18} /></button>
        <div>
          <h1 className='font-bold text-lg'>OMEGIA Avatars</h1>
          <p className='text-xs text-slate-400'>Crée un personnage qui te ressemble.</p>
        </div>
      </header>

      <div className={`${card} p-4 flex flex-col sm:flex-row items-center gap-4`}>
        <img src={uri} alt='Aperçu de ton avatar' className='w-44 h-auto rounded-3xl shadow-lg' />
        <div className='text-center sm:text-left'>
          <div className='text-lg font-bold'>Ton personnage</div>
          <p className='text-sm text-slate-400 mt-1'>10 carnations, 18 coiffures (afro, locks, tresses, nattes, bantu knots, gélé, hijab…), visages, tenues africaines et accessoires. L’avatar sert de photo de profil.</p>
          <div className='flex flex-wrap gap-2 mt-4 justify-center sm:justify-start'>
            <button onClick={save} disabled={busy} className={btn}>{busy ? 'Enregistrement…' : 'Enregistrer et utiliser'}</button>
            <button type='button' onClick={() => { setMessage(''); setCfg(randomAvatar()); }} className='px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-semibold flex items-center gap-2'><Shuffle className='w-4 h-4' />Au hasard</button>
          </div>
          {message && <p className='text-xs text-emerald-300 mt-2'>{message}</p>}
        </div>
      </div>

      <div className={`${card} p-4`}>
        <div className='flex gap-2 overflow-x-auto'>
          {TABS.map(([id, t]) => <button key={id} type='button' onClick={() => setTab(id)} className={chip(tab === id)}>{t}</button>)}
        </div>

        {tab === 'visage' && (
          <>
            {swatches('Carnation', 'skin', SKINS)}
            {choices('Forme du visage', 'face')}
            {choices('Âge', 'age')}
            {choices('Yeux', 'eyes')}
            {swatches('Couleur des yeux', 'eyeColor', EYE_COLORS)}
            {choices('Sourcils', 'brows')}
            {choices('Nez', 'nose')}
            {choices('Bouche', 'mouth')}
            {swatches('Couleur des lèvres', 'lip', LIP_COLORS)}
            <Title>Détails</Title>
            <div className='flex flex-wrap gap-2'>{toggle('Joues rosées', 'blush')}{toggle('Taches de rousseur', 'freckles')}{toggle('Grain de beauté', 'mole')}</div>
          </>
        )}

        {tab === 'cheveux' && (
          <>
            {choices('Coiffure', 'hair')}
            {swatches('Couleur des cheveux et de la barbe', 'hairColor', HAIR_COLORS)}
            {(cfg.hair === 'hijab' || cfg.hair === 'wrap') && swatches('Couleur du foulard', 'wrap', CLOTH_COLORS)}
            {choices('Barbe', 'beard')}
            <Title>Détails</Title>
            <div className='flex flex-wrap gap-2'>{toggle('Perles dans les cheveux', 'beads')}</div>
          </>
        )}

        {tab === 'style' && (
          <>
            {choices('Morphologie', 'body')}
            {choices('Tenue', 'outfitType')}
            {swatches('Couleur de la tenue', 'outfit', CLOTH_COLORS)}
            {(cfg.outfitType === 'wax' || cfg.outfitType === 'boubou' || cfg.outfitType === 'suit' || ['stripe', 'tiedye', 'crochet'].includes(cfg.outfitType) || cfg.hat === 'band' || cfg.hat === 'dots') && swatches('Couleur des motifs', 'outfit2', CLOTH_COLORS)}
            {choices('Lunettes', 'glasses')}
            {choices('Boucles d’oreilles', 'earrings')}
            {choices('Collier', 'necklace')}
            {choices('Couvre-chef', 'hat')}
          </>
        )}

        {tab === 'fond' && (
          <div>
            <Title>Arrière-plan</Title>
            <div className='grid grid-cols-4 gap-2'>
              {BGS.map((b) => (
                <button key={b.id} type='button' onClick={() => set('bg', b.id)} aria-label={b.label} className={`h-14 rounded-xl border-2 ${cfg.bg === b.id ? 'border-white' : 'border-slate-700'}`} style={{ background: `linear-gradient(135deg, ${b.a}, ${b.b})` }} />
              ))}
            </div>
          </div>
        )}
      </div>
      <p className='text-[11px] text-slate-500'>Les avatars déjà enregistrés restent valides : leurs réglages sont repris automatiquement.</p>
    </div>
  );
}

export default AvatarStudio;
