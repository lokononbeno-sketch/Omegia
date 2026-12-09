import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Trophy } from 'lucide-react';
import supabase from '../../lib/supabase';
import { Awale, Chifoumi, Game2048, Morpion, Quiz, Snake } from './MiniGames';

const Memory = lazy(() => import('./OmegiaExtras').then((m) => ({ default: m.GamesHub })));

const GAMES = [
  { key: 'memory-match', emoji: '🧠', name: 'Memory Match', desc: 'Retrouve les paires' },
  { key: 'awale', emoji: '🌰', name: 'Awalé', desc: 'Le jeu africain, contre l’ordinateur', C: Awale },
  { key: 'morpion', emoji: '❌', name: 'Morpion', desc: 'Enchaîne les victoires', C: Morpion },
  { key: 'quiz-afrique', emoji: '🌍', name: 'Quiz Afrique', desc: '10 questions sur l’Afrique et le Bénin', C: Quiz },
  { key: '2048', emoji: '🔢', name: '2048', desc: 'Fusionne les tuiles', C: Game2048 },
  { key: 'snake', emoji: '🐍', name: 'Snake', desc: 'Mange sans te mordre', C: Snake },
  { key: 'chifoumi', emoji: '✂️', name: 'Pierre-feuille-ciseaux', desc: 'Bats ton record de série', C: Chifoumi },
];

function Board({ gameKey, refresh }) {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('omegia_game_scores').select('user_id,score,duration_seconds').eq('game_key', gameKey).order('score', { ascending: false }).limit(40);
      const best = new Map();
      (data || []).forEach((r) => { if (!best.has(r.user_id)) best.set(r.user_id, r); });
      const top = [...best.values()].slice(0, 10);
      const ids = top.map((r) => r.user_id);
      const { data: ps } = ids.length ? await supabase.from('profiles').select('*').in('id', ids) : { data: [] };
      const m = new Map((ps || []).map((p) => [p.id, p]));
      setRows(top.map((r) => ({ ...r, p: m.get(r.user_id) })));
    })();
  }, [gameKey, refresh]);
  return (
    <div className='bg-slate-900 border border-slate-800 rounded-2xl p-4 mt-4'>
      <div className='flex items-center gap-2 font-semibold'><Trophy className='w-5 h-5 text-amber-300' />Meilleurs scores</div>
      {rows === null ? <p className='text-xs text-slate-500 mt-2'>Chargement…</p> : rows.length === 0 ? <p className='text-xs text-slate-500 mt-2'>Aucun score pour le moment. Sois le premier !</p> : (
        <div className='mt-2 space-y-2'>
          {rows.map((r, i) => <div key={r.user_id} className='flex justify-between text-sm border-t border-slate-800 pt-2'><span>{i + 1}. {r.p?.first_name || r.p?.username || 'Joueur'}</span><span className='text-slate-300'>{r.score} pts</span></div>)}
        </div>
      )}
    </div>
  );
}

// Centre de jeux OMEGIA : plusieurs jeux, scores et classement par jeu.
export default function GamesCenter({ currentUser, onBack }) {
  const [game, setGame] = useState(null);
  const [note, setNote] = useState('');
  const [tick, setTick] = useState(0);
  const g = GAMES.find((x) => x.key === game);
  const busy = useRef(false);

  const onScore = async (score, secs) => {
    if (!g || busy.current || !currentUser) return;
    busy.current = true;
    const { error } = await supabase.from('omegia_game_scores').insert({ user_id: currentUser.id, game_key: g.key, score: Math.max(0, Math.round(score)), duration_seconds: Math.max(0, Math.round(secs || 0)) });
    busy.current = false;
    setNote(error ? 'Score non enregistré.' : 'Score enregistré : ' + Math.round(score) + ' pts 🏆');
    if (!error) setTick((t) => t + 1);
  };

  if (game === 'memory-match') {
    return <Suspense fallback={<div className='py-12 text-center text-sm text-slate-400'>Chargement…</div>}><Memory currentUser={currentUser} onBack={() => setGame(null)} /></Suspense>;
  }

  if (g) {
    const C = g.C;
    return (
      <div className='max-w-xl mx-auto pb-8 text-slate-100'>
        <header className='flex items-center gap-2 mb-4'>
          <button type='button' onClick={() => { setGame(null); setNote(''); }} className='p-2 rounded-xl bg-slate-800'><ArrowLeft size={18} /></button>
          <div><h1 className='font-bold text-lg'>{g.emoji} {g.name}</h1><p className='text-xs text-slate-400'>{g.desc}</p></div>
        </header>
        <div className='bg-slate-900 border border-slate-800 rounded-2xl p-4'>
          <C onScore={onScore} />
          {note && <p className='text-xs text-amber-300 mt-3'>{note}</p>}
        </div>
        <Board gameKey={g.key} refresh={tick} />
      </div>
    );
  }

  return (
    <div className='max-w-xl mx-auto pb-8 text-slate-100'>
      <header className='flex items-center gap-2 mb-4'>
        <button type='button' onClick={onBack} className='p-2 rounded-xl bg-slate-800'><ArrowLeft size={18} /></button>
        <div><h1 className='font-bold text-lg'>OMEGIA Games</h1><p className='text-xs text-slate-400'>Joue, bats des records et monte au classement.</p></div>
      </header>
      <div className='grid grid-cols-2 gap-3'>
        {GAMES.map((x) => (
          <button key={x.key} type='button' onClick={() => { setNote(''); setGame(x.key); }} className='text-left bg-slate-900 border border-slate-800 hover:border-purple-500 rounded-2xl p-4'>
            <div className='text-4xl'>{x.emoji}</div>
            <div className='mt-2 font-semibold'>{x.name}</div>
            <div className='text-xs text-slate-400 mt-0.5'>{x.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
