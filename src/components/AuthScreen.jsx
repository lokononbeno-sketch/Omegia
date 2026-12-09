import { useEffect, useState } from 'react';
import { Fingerprint } from 'lucide-react';
import supabase from '../lib/supabase';
import OmegiaEye from './OmegiaEye';
import { useAuth } from '../contexts/AuthContext';
import { biometricAvailable, disableBiometric, enableBiometric, readBiometricLogin, savedBiometricEmail } from '../lib/biometric';

const redirectTo = () =>
  /^https?:\/\/(localhost|127\.0\.0\.1)/.test(window.location.origin)
    ? 'https://omegia.netlify.app/'
    : window.location.origin + window.location.pathname;

const translate = (msg = '') => {
  if (/invalid login credentials/i.test(msg)) return 'E-mail ou mot de passe incorrect.';
  if (/email not confirmed/i.test(msg)) return 'Confirme d’abord ton e-mail (pense à regarder les spams).';
  if (/already registered|already been registered/i.test(msg)) return 'Cet e-mail a déjà un compte : connecte-toi.';
  if (/rate limit/i.test(msg)) return 'Trop de tentatives. Réessaie dans quelques minutes.';
  if (/password/i.test(msg) && /character/i.test(msg)) return 'Le mot de passe doit avoir au moins 8 caractères.';
  return msg || 'Une erreur est survenue.';
};

const inputCls = 'w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500';

export default function AuthScreen() {
  const { recovery, clearRecovery } = useAuth();
  const [mode, setMode] = useState('login'); // login | signup | forgot
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [bioAvail, setBioAvail] = useState(false);
  const [bioEmail, setBioEmail] = useState(savedBiometricEmail());
  const [useBio, setUseBio] = useState(true);

  useEffect(() => {
    biometricAvailable().then(setBioAvail);
  }, []);

  const loginWithFinger = async () => {
    setBusy(true);
    setError('');
    setInfo('');
    let stale = false;
    try {
      const c = await readBiometricLogin();
      const { error: err } = await supabase.auth.signInWithPassword({ email: c.email, password: c.password });
      if (err) {
        stale = true;
        await disableBiometric();
        setBioEmail('');
        throw err;
      }
    } catch (err) {
      setError(stale ? 'Ton mot de passe a changé : connecte-toi avec ton e-mail, puis réactive l’empreinte.' : 'Empreinte non reconnue ou annulée. Réessaie ou utilise ton e-mail.');
    } finally {
      setBusy(false);
    }
  };

  const removeFinger = async () => {
    await disableBiometric();
    setBioEmail('');
    setInfo('Connexion par empreinte retirée de cet appareil.');
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setInfo('');
    try {
      if (recovery) {
        if (password.length < 8) throw new Error('Le mot de passe doit avoir au moins 8 caractères.');
        const { error: err } = await supabase.auth.updateUser({ password });
        if (err) throw err;
        clearRecovery();
      } else if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (err) throw err;
        if (bioAvail && useBio && !bioEmail) {
          try { await enableBiometric(email.trim(), password); } catch (be) { /* activation annulée : la connexion reste valide */ }
        }
      } else if (mode === 'signup') {
        if (!firstName.trim() || !lastName.trim()) throw new Error('Indique ton prénom et ton nom.');
        if (password.length < 8) throw new Error('Le mot de passe doit avoir au moins 8 caractères.');
        if (!adult) throw new Error('Tu dois avoir au moins 13 ans pour t’inscrire.');
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { first_name: firstName.trim(), last_name: lastName.trim() }, emailRedirectTo: redirectTo() },
        });
        if (err) throw err;
        if (!data.session) setInfo('Compte créé ! Un e-mail de confirmation t’a été envoyé : ouvre le lien puis connecte-toi.');
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: redirectTo() });
        if (err) throw err;
        setInfo('Si cet e-mail a un compte, un lien de réinitialisation vient de t’être envoyé.');
      }
    } catch (err) {
      setError(translate(err.message));
    } finally {
      setBusy(false);
    }
  };

  const title = recovery ? 'Nouveau mot de passe' : mode === 'login' ? 'Connexion' : mode === 'signup' ? 'Créer un compte' : 'Mot de passe oublié';

  return (
    <div className='min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-slate-950 via-indigo-950/40 to-slate-950 text-slate-100' style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className='w-full max-w-sm bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-2xl animate-fade-in'>
        <div className='flex flex-col items-center mb-5'>
          <OmegiaEye size='large' showModal={false} />
          <h1 className='mt-3 font-extrabold text-2xl tracking-wider bg-gradient-to-r from-purple-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent'>OMEGIA</h1>
          <p className='text-xs text-slate-400'>Connecter • Partager • Créer</p>
        </div>

        <h2 className='font-bold text-base text-white mb-3'>{title}</h2>

        {error && <div className='p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 mb-3'>{error}</div>}
        {info && <div className='p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 mb-3'>{info}</div>}

        {!recovery && mode === 'login' && bioAvail && bioEmail && (
          <div className='mb-4'>
            <button type='button' onClick={loginWithFinger} disabled={busy} className='w-full py-3 border border-purple-500/60 bg-purple-600/10 hover:bg-purple-600/20 disabled:opacity-60 text-white font-bold rounded-xl text-sm flex items-center justify-center space-x-2'>
              <Fingerprint className='w-5 h-5 text-purple-300' />
              <span>Se connecter avec l’empreinte</span>
            </button>
            <p className='text-[11px] text-slate-500 text-center mt-1.5 truncate'>{bioEmail}</p>
            <div className='flex items-center my-3 text-[11px] text-slate-500'>
              <span className='flex-1 h-px bg-slate-800' />
              <span className='px-2'>ou avec ton e-mail</span>
              <span className='flex-1 h-px bg-slate-800' />
            </div>
          </div>
        )}

        <form onSubmit={submit} className='space-y-3'>
          {!recovery && mode === 'signup' && (
            <div className='flex gap-2'>
              <input className={inputCls} placeholder='Prénom' value={firstName} onChange={(e) => setFirstName(e.target.value)} maxLength={50} autoComplete='given-name' />
              <input className={inputCls} placeholder='Nom' value={lastName} onChange={(e) => setLastName(e.target.value)} maxLength={50} autoComplete='family-name' />
            </div>
          )}
          {!recovery && (
            <input className={inputCls} type='email' required placeholder='Adresse e-mail' value={email} onChange={(e) => setEmail(e.target.value)} autoComplete='email' />
          )}
          {mode !== 'forgot' && (
            <input
              className={inputCls}
              type='password'
              required
              placeholder={recovery ? 'Nouveau mot de passe (8 caractères min.)' : 'Mot de passe'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          )}
          {!recovery && mode === 'login' && bioAvail && !bioEmail && (
            <label className='flex items-start gap-2 text-xs text-slate-300'>
              <input type='checkbox' checked={useBio} onChange={(e) => setUseBio(e.target.checked)} className='mt-0.5' />
              <span className='flex items-center gap-1.5'><Fingerprint className='w-4 h-4 text-purple-300' />Activer la connexion par empreinte sur cet appareil</span>
            </label>
          )}
          {!recovery && mode === 'signup' && (
            <label className='flex items-start gap-2 text-xs text-slate-400'>
              <input type='checkbox' checked={adult} onChange={(e) => setAdult(e.target.checked)} className='mt-0.5' />
              <span>J’ai au moins 13 ans et j’accepte de respecter les autres membres.</span>
            </label>
          )}
          <button type='submit' disabled={busy} className='w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-125 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg text-sm'>
            {busy ? 'Un instant…' : recovery ? 'Enregistrer' : mode === 'login' ? 'Se connecter' : mode === 'signup' ? 'Créer mon compte' : 'Envoyer le lien'}
          </button>
        </form>

        {!recovery && (
          <div className='mt-4 text-center text-xs text-slate-400 space-y-1.5'>
            {mode === 'login' && (
              <>
                <button type='button' onClick={() => { setMode('forgot'); setError(''); setInfo(''); }} className='text-cyan-300 hover:underline block mx-auto'>Mot de passe oublié ?</button>
                <button type='button' onClick={() => { setMode('signup'); setError(''); setInfo(''); }} className='text-purple-300 hover:underline block mx-auto'>Pas encore de compte ? Créer un compte</button>
                {bioEmail && <button type='button' onClick={removeFinger} className='text-slate-500 hover:underline block mx-auto'>Retirer l’empreinte de cet appareil</button>}
              </>
            )}
            {mode !== 'login' && (
              <button type='button' onClick={() => { setMode('login'); setError(''); setInfo(''); }} className='text-purple-300 hover:underline'>← Retour à la connexion</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
