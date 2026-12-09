import { useEffect, useRef, useState } from 'react';

const btn = 'px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-sm font-semibold text-white';
const Msg = ({ children }) => (children ? <p className='text-sm text-emerald-300 mt-3'>{children}</p> : null);
const rnd = (n) => Math.floor(Math.random() * n);

/* ---------- Morpion (contre l'ordinateur) ---------- */
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const winner = (b) => { for (const [x, y, z] of LINES) if (b[x] && b[x] === b[y] && b[x] === b[z]) return b[x]; return b.every(Boolean) ? 'D' : null; };
function minimax(b, turn) {
  const w = winner(b);
  if (w === 'O') return 1;
  if (w === 'X') return -1;
  if (w === 'D') return 0;
  const scores = [];
  b.forEach((c, i) => { if (!c) { const n = b.slice(); n[i] = turn; scores.push(minimax(n, turn === 'O' ? 'X' : 'O')); } });
  return turn === 'O' ? Math.max(...scores) : Math.min(...scores);
}
function aiMove(b) {
  const free = b.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  if (Math.random() < 0.3) return free[rnd(free.length)];
  let best = -2; let pick = free[0];
  free.forEach((i) => { const n = b.slice(); n[i] = 'O'; const s = minimax(n, 'X'); if (s > best) { best = s; pick = i; } });
  return pick;
}
export function Morpion({ onScore }) {
  const [b, setB] = useState(Array(9).fill(null));
  const [streak, setStreak] = useState(0);
  const [msg, setMsg] = useState('Tu es X. À toi de jouer !');
  const done = winner(b);
  const end = (w) => {
    if (w === 'X') { const s = streak + 1; setStreak(s); setMsg('Bravo, tu gagnes ! Série : ' + s); onScore(s * 100, 0); } else { setStreak(0); setMsg(w === 'O' ? 'L’ordinateur gagne.' : 'Match nul.'); }
  };
  const play = (i) => {
    if (b[i] || done) return;
    const n = b.slice(); n[i] = 'X';
    let w = winner(n);
    if (!w) { n[aiMove(n)] = 'O'; w = winner(n); }
    setB(n);
    if (w) end(w);
  };
  const reset = () => { setB(Array(9).fill(null)); setMsg('Tu es X. À toi de jouer !'); };
  return (
    <div>
      <div className='grid grid-cols-3 gap-2 max-w-[260px] mx-auto'>
        {b.map((c, i) => <button key={i} type='button' onClick={() => play(i)} className={'aspect-square rounded-xl bg-slate-800 border border-slate-700 text-4xl font-extrabold ' + (c === 'X' ? 'text-pink-400' : 'text-cyan-300')}>{c}</button>)}
      </div>
      <Msg>{msg}</Msg>
      <button type='button' onClick={reset} className={btn + ' mt-3'}>{done ? 'Rejouer' : 'Recommencer'}</button>
    </div>
  );
}

/* ---------- Awalé (contre l'ordinateur) ---------- */
// Cases 0-5 : les tiennes (gauche → droite). Cases 6-11 : l'adversaire. Les graines tournent dans le sens des indices.
const side = (p) => (p === 0 ? [0, 1, 2, 3, 4, 5] : [6, 7, 8, 9, 10, 11]);
function sow(board, i, p) {
  const b = board.slice();
  let seeds = b[i]; b[i] = 0; let pos = i;
  while (seeds > 0) { pos = (pos + 1) % 12; if (pos === i) continue; b[pos] += 1; seeds -= 1; }
  const opp = side(1 - p);
  let gain = 0;
  if (opp.includes(pos) && (b[pos] === 2 || b[pos] === 3)) {
    const nb = b.slice(); let g = 0; let q = pos;
    while (opp.includes(q) && (nb[q] === 2 || nb[q] === 3)) { g += nb[q]; nb[q] = 0; q = (q + 11) % 12; }
    const left = opp.reduce((s, k) => s + nb[k], 0);
    if (left > 0) { gain = g; for (let k = 0; k < 12; k += 1) b[k] = nb[k]; }
  }
  return { b, gain };
}
const moves = (b, p) => side(p).filter((i) => b[i] > 0);
export function Awale({ onScore }) {
  const fresh = () => ({ b: Array(12).fill(4), cap: [0, 0], turn: 0, over: false, n: 0 });
  const [g, setG] = useState(fresh);
  const [msg, setMsg] = useState('À toi : touche une de tes cases (en bas).');
  const finish = (s, why) => {
    const b = s.b.slice(); const cap = s.cap.slice();
    if (why === 'stuck') { const p = s.turn === 0 ? 1 : 0; cap[p] += side(p).reduce((a, k) => a + b[k], 0); }
    const win = cap[0] > cap[1];
    setG({ ...s, cap, over: true });
    setMsg((win ? 'Victoire ! ' : cap[0] === cap[1] ? 'Égalité. ' : 'Défaite. ') + 'Tu as capturé ' + cap[0] + ' graines, l’ordinateur ' + cap[1] + '.');
    if (win) onScore(cap[0] * 10 + 100, 0);
  };
  const step = (s, i) => {
    const { b, gain } = sow(s.b, i, s.turn);
    const cap = s.cap.slice(); cap[s.turn] += gain;
    return { b, cap, turn: 1 - s.turn, over: false, n: s.n + 1 };
  };
  const check = (s) => {
    if (s.cap[0] >= 25 || s.cap[1] >= 25 || s.n > 200) { finish(s, 'cap'); return true; }
    if (moves(s.b, s.turn).length === 0) { finish(s, 'stuck'); return true; }
    return false;
  };
  const aiPlay = (s) => {
    const ms = moves(s.b, 1);
    let best = -99; let pick = ms[0];
    ms.forEach((i) => {
      const r = sow(s.b, i, 1);
      const reply = moves(r.b, 0).reduce((m, k) => Math.max(m, sow(r.b, k, 0).gain), 0);
      const sc = r.gain - reply + Math.random() * 0.5;
      if (sc > best) { best = sc; pick = i; }
    });
    return step(s, pick);
  };
  const play = (i) => {
    if (g.over || g.turn !== 0 || g.b[i] === 0) return;
    let s = step(g, i);
    if (check(s)) return;
    s = aiPlay(s);
    if (check(s)) return;
    setG(s);
    setMsg('À toi !');
  };
  const cell = (i, mine) => (
    <button key={i} type='button' onClick={() => mine && play(i)} className={'aspect-square rounded-full border text-lg font-bold ' + (mine ? 'bg-amber-700/40 border-amber-500' : 'bg-slate-800 border-slate-700')}>{g.b[i]}</button>
  );
  return (
    <div>
      <div className='text-xs text-slate-400 flex justify-between mb-2'><span>Toi : {g.cap[0]} graines</span><span>Ordinateur : {g.cap[1]}</span></div>
      <div className='grid grid-cols-6 gap-2'>{[11, 10, 9, 8, 7, 6].map((i) => cell(i, false))}</div>
      <div className='grid grid-cols-6 gap-2 mt-2'>{[0, 1, 2, 3, 4, 5].map((i) => cell(i, true))}</div>
      <p className='text-[11px] text-slate-500 mt-2'>Sème tes graines dans le sens des flèches du jeu : bas vers la droite, puis haut vers la gauche. Capture les cases de l’adversaire qui finissent à 2 ou 3 graines. Premier à 25 !</p>
      <Msg>{msg}</Msg>
      <button type='button' onClick={() => { setG(fresh()); setMsg('À toi : touche une de tes cases (en bas).'); }} className={btn + ' mt-3'}>{g.over ? 'Rejouer' : 'Recommencer'}</button>
    </div>
  );
}

/* ---------- 2048 ---------- */
const empty = () => Array.from({ length: 4 }, () => Array(4).fill(0));
function addTile(g) {
  const free = [];
  g.forEach((r, y) => r.forEach((v, x) => { if (!v) free.push([y, x]); }));
  if (!free.length) return g;
  const [y, x] = free[rnd(free.length)];
  const n = g.map((r) => r.slice()); n[y][x] = Math.random() < 0.9 ? 2 : 4; return n;
}
function slideRow(row) {
  const t = row.filter(Boolean); let gained = 0;
  for (let i = 0; i < t.length - 1; i += 1) if (t[i] === t[i + 1]) { t[i] *= 2; gained += t[i]; t.splice(i + 1, 1); }
  while (t.length < 4) t.push(0);
  return { row: t, gained };
}
function move(g, dir) {
  let gained = 0; let n = g.map((r) => r.slice());
  const rot = (m) => m[0].map((_, i) => m.map((r) => r[i]).reverse());
  const turns = { left: 0, up: 3, right: 2, down: 1 }[dir];
  for (let i = 0; i < turns; i += 1) n = rot(n);
  n = n.map((r) => { const s = slideRow(r); gained += s.gained; return s.row; });
  for (let i = 0; i < (4 - turns) % 4; i += 1) n = rot(n);
  return { g: n, gained, moved: JSON.stringify(n) !== JSON.stringify(g) };
}
const canMove = (g) => ['left', 'right', 'up', 'down'].some((d) => move(g, d).moved);
const TILE = { 0: 'bg-slate-800', 2: 'bg-amber-100 text-slate-800', 4: 'bg-amber-200 text-slate-800', 8: 'bg-orange-400', 16: 'bg-orange-500', 32: 'bg-red-500', 64: 'bg-red-600', 128: 'bg-yellow-400 text-slate-900', 256: 'bg-yellow-500 text-slate-900', 512: 'bg-yellow-600', 1024: 'bg-purple-500', 2048: 'bg-purple-700' };
export function Game2048({ onScore }) {
  const [g, setG] = useState(() => addTile(addTile(empty())));
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const touch = useRef(null);
  const reported = useRef(false);
  const go = (dir) => {
    if (over) return;
    const r = move(g, dir);
    if (!r.moved) return;
    const n = addTile(r.g);
    setG(n); setScore((s) => s + r.gained);
    if (!canMove(n)) { setOver(true); }
  };
  useEffect(() => { if (over && !reported.current && score > 0) { reported.current = true; onScore(score, 0); } }, [over]);
  const reset = () => { setG(addTile(addTile(empty()))); setScore(0); setOver(false); reported.current = false; };
  const onEnd = (e) => {
    if (!touch.current) return;
    const t = e.changedTouches[0]; const dx = t.clientX - touch.current.x; const dy = t.clientY - touch.current.y;
    touch.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  };
  return (
    <div>
      <div className='flex justify-between text-sm mb-2'><span>Score : <b>{score}</b></span><span className='text-slate-400'>Glisse le doigt sur la grille</span></div>
      <div className='grid grid-cols-4 gap-2 p-2 rounded-2xl bg-slate-950 touch-none' onTouchStart={(e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; }} onTouchEnd={onEnd}>
        {g.flat().map((v, i) => <div key={i} className={'aspect-square rounded-lg flex items-center justify-center font-extrabold ' + (v > 999 ? 'text-lg ' : 'text-2xl ') + (TILE[v] || 'bg-purple-800') }>{v || ''}</div>)}
      </div>
      <div className='grid grid-cols-3 gap-2 max-w-[180px] mx-auto mt-3'>
        <span /><button type='button' className={btn} onClick={() => go('up')}>↑</button><span />
        <button type='button' className={btn} onClick={() => go('left')}>←</button><button type='button' className={btn} onClick={() => go('down')}>↓</button><button type='button' className={btn} onClick={() => go('right')}>→</button>
      </div>
      <Msg>{over ? 'Partie terminée ! Score : ' + score : ''}</Msg>
      <button type='button' onClick={reset} className={btn + ' mt-3'}>Nouvelle partie</button>
    </div>
  );
}

/* ---------- Quiz Afrique ---------- */
const QUESTIONS = [
  ['Quelle est la capitale officielle du Bénin ?', ['Cotonou', 'Porto-Novo', 'Abomey', 'Parakou'], 1],
  ['Quel est le plus long fleuve d’Afrique ?', ['Le Niger', 'Le Congo', 'Le Nil', 'Le Zambèze'], 2],
  ['Quel est le plus grand pays d’Afrique par sa superficie ?', ['L’Algérie', 'Le Soudan', 'La RD Congo', 'La Libye'], 0],
  ['Quel pays d’Afrique est le plus peuplé ?', ['L’Éthiopie', 'L’Égypte', 'Le Nigeria', 'L’Afrique du Sud'], 2],
  ['Quelle est la plus haute montagne d’Afrique ?', ['Le mont Kenya', 'Le Kilimandjaro', 'Le mont Cameroun', 'L’Atlas'], 1],
  ['En quelle année le Bénin est-il devenu indépendant ?', ['1956', '1960', '1972', '1990'], 1],
  ['Quel était l’ancien nom du Bénin ?', ['Dahomey', 'Haute-Volta', 'Gold Coast', 'Zaïre'], 0],
  ['Dans quelle région d’Afrique parle-t-on surtout le swahili ?', ['Afrique de l’Ouest', 'Afrique du Nord', 'Afrique de l’Est', 'Afrique centrale'], 2],
  ['Quel est le plus grand désert chaud d’Afrique ?', ['Le Kalahari', 'Le Namib', 'Le Sahara', 'Le Karoo'], 2],
  ['Quelle est la capitale du Sénégal ?', ['Dakar', 'Bamako', 'Conakry', 'Abidjan'], 0],
  ['Quelle monnaie est utilisée au Bénin ?', ['Le naira', 'Le cedi', 'Le franc CFA', 'Le rand'], 2],
  ['Les célèbres Amazones (Agoodjié) viennent de quel royaume ?', ['Ashanti', 'Dahomey', 'Mali', 'Zoulou'], 1],
  ['Quelle ville est la capitale économique du Bénin ?', ['Cotonou', 'Ouidah', 'Natitingou', 'Kandi'], 0],
  ['Quelle est la capitale du Ghana ?', ['Kumasi', 'Lomé', 'Accra', 'Tema'], 2],
  ['Quel est le plus grand lac d’Afrique ?', ['Le lac Tchad', 'Le lac Victoria', 'Le lac Malawi', 'Le lac Volta'], 1],
  ['Lequel de ces pays n’a pas de côte maritime ?', ['Le Ghana', 'Le Bénin', 'Le Togo', 'Le Mali'], 3],
  ['Quel océan borde l’Afrique à l’ouest ?', ['L’océan Indien', 'L’océan Atlantique', 'L’océan Pacifique', 'L’océan Arctique'], 1],
  ['Quelle est la capitale du Togo ?', ['Lomé', 'Kara', 'Sokodé', 'Atakpamé'], 0],
  ['Sur quel fleuve se trouvent les chutes Victoria ?', ['Le Nil', 'Le Niger', 'Le Zambèze', 'Le Limpopo'], 2],
  ['Qui fut le premier président du Bénin indépendant ?', ['Mathieu Kérékou', 'Hubert Maga', 'Nicéphore Soglo', 'Boni Yayi'], 1],
];
export function Quiz({ onScore }) {
  const [qs, setQs] = useState(() => QUESTIONS.slice().sort(() => Math.random() - 0.5).slice(0, 10));
  const [i, setI] = useState(0);
  const [ok, setOk] = useState(0);
  const [sel, setSel] = useState(null);
  const [fin, setFin] = useState(false);
  const t0 = useRef(Date.now());
  const q = qs[i];
  const pick = (k) => { if (sel !== null) return; setSel(k); if (k === q[2]) setOk((o) => o + 1); };
  const next = () => {
    if (i + 1 >= qs.length) { const secs = Math.round((Date.now() - t0.current) / 1000); setFin(true); onScore(ok * 100, secs); } else { setI(i + 1); setSel(null); }
  };
  const again = () => { setQs(QUESTIONS.slice().sort(() => Math.random() - 0.5).slice(0, 10)); setI(0); setOk(0); setSel(null); setFin(false); t0.current = Date.now(); };
  if (fin) return <div><div className='text-3xl font-extrabold'>{ok} / {qs.length}</div><Msg>{ok >= 8 ? 'Excellent, tu connais bien l’Afrique !' : ok >= 5 ? 'Pas mal, continue !' : 'Tu peux faire mieux, réessaie !'}</Msg><button type='button' onClick={again} className={btn + ' mt-3'}>Rejouer</button></div>;
  return (
    <div>
      <div className='text-xs text-slate-400 mb-2'>Question {i + 1} / {qs.length} · Bonnes réponses : {ok}</div>
      <div className='text-[17px] font-semibold mb-3'>{q[0]}</div>
      <div className='space-y-2'>
        {q[1].map((o, k) => (
          <button key={k} type='button' onClick={() => pick(k)} className={'w-full text-left px-4 py-3 rounded-xl border text-[15px] ' + (sel === null ? 'bg-slate-800 border-slate-700' : k === q[2] ? 'bg-emerald-700/50 border-emerald-400' : k === sel ? 'bg-red-700/50 border-red-400' : 'bg-slate-800 border-slate-700 opacity-60')}>{o}</button>
        ))}
      </div>
      {sel !== null && <button type='button' onClick={next} className={btn + ' mt-4'}>{i + 1 >= qs.length ? 'Voir mon score' : 'Suivant'}</button>}
    </div>
  );
}

/* ---------- Snake ---------- */
const N = 15;
export function Snake({ onScore }) {
  const [snake, setSnake] = useState([[7, 7], [7, 6], [7, 5]]);
  const [food, setFood] = useState([3, 10]);
  const [over, setOver] = useState(false);
  const [run, setRun] = useState(false);
  const dir = useRef([0, 1]);
  const next = useRef([0, 1]);
  const touch = useRef(null);
  const t0 = useRef(0);
  const reported = useRef(false);
  const score = (snake.length - 3) * 10;
  const turn = (d) => { const c = dir.current; if (c[0] + d[0] === 0 && c[1] + d[1] === 0) return; next.current = d; };
  useEffect(() => {
    if (!run || over) return undefined;
    const id = setInterval(() => {
      setSnake((s) => {
        dir.current = next.current;
        const h = [s[0][0] + dir.current[0], s[0][1] + dir.current[1]];
        if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || s.some((c) => c[0] === h[0] && c[1] === h[1])) { setOver(true); setRun(false); return s; }
        const eat = h[0] === food[0] && h[1] === food[1];
        const n = [h, ...s]; if (!eat) n.pop();
        if (eat) { let f; do { f = [rnd(N), rnd(N)]; } while (n.some((c) => c[0] === f[0] && c[1] === f[1])); setFood(f); }
        return n;
      });
    }, 150);
    return () => clearInterval(id);
  }, [run, over, food]);
  useEffect(() => { if (over && !reported.current && score > 0) { reported.current = true; onScore(score, Math.round((Date.now() - t0.current) / 1000)); } }, [over]);
  const start = () => { setSnake([[7, 7], [7, 6], [7, 5]]); setFood([3, 10]); dir.current = [0, 1]; next.current = [0, 1]; setOver(false); setRun(true); reported.current = false; t0.current = Date.now(); };
  const onEnd = (e) => {
    if (!touch.current) return;
    const t = e.changedTouches[0]; const dx = t.clientX - touch.current.x; const dy = t.clientY - touch.current.y; touch.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    turn(Math.abs(dx) > Math.abs(dy) ? [0, dx > 0 ? 1 : -1] : [dy > 0 ? 1 : -1, 0]);
  };
  const cells = [];
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) {
    const isS = snake.some((c) => c[0] === y && c[1] === x); const head = snake[0][0] === y && snake[0][1] === x;
    cells.push(<div key={y + '-' + x} className={'aspect-square rounded-sm ' + (head ? 'bg-emerald-300' : isS ? 'bg-emerald-500' : food[0] === y && food[1] === x ? 'bg-rose-500 rounded-full' : 'bg-slate-800')} />);
  }
  return (
    <div>
      <div className='text-sm mb-2'>Score : <b>{score}</b> <span className='text-slate-400 text-xs'>· glisse le doigt pour tourner</span></div>
      <div className='grid gap-px p-1 rounded-xl bg-slate-950 touch-none' style={{ gridTemplateColumns: 'repeat(' + N + ', minmax(0, 1fr))' }} onTouchStart={(e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; }} onTouchEnd={onEnd}>{cells}</div>
      <div className='grid grid-cols-3 gap-2 max-w-[180px] mx-auto mt-3'>
        <span /><button type='button' className={btn} onClick={() => turn([-1, 0])}>↑</button><span />
        <button type='button' className={btn} onClick={() => turn([0, -1])}>←</button><button type='button' className={btn} onClick={() => turn([1, 0])}>↓</button><button type='button' className={btn} onClick={() => turn([0, 1])}>→</button>
      </div>
      <Msg>{over ? 'Perdu ! Score : ' + score : ''}</Msg>
      <button type='button' onClick={start} className={btn + ' mt-3'}>{run ? 'Recommencer' : over ? 'Rejouer' : 'Jouer'}</button>
    </div>
  );
}

/* ---------- Pierre – feuille – ciseaux ---------- */
const CH = [['🪨', 'Pierre'], ['📄', 'Feuille'], ['✂️', 'Ciseaux']];
export function Chifoumi({ onScore }) {
  const [streak, setStreak] = useState(0);
  const [last, setLast] = useState(null);
  const play = (me) => {
    const cpu = rnd(3);
    const r = me === cpu ? 'draw' : (me - cpu + 3) % 3 === 1 ? 'win' : 'lose';
    setLast({ me, cpu, r });
    if (r === 'win') setStreak((s) => s + 1);
    else if (r === 'lose') { if (streak > 0) onScore(streak * 50, 0); setStreak(0); }
  };
  return (
    <div>
      <div className='text-sm mb-3'>Victoires d’affilée : <b>{streak}</b></div>
      <div className='grid grid-cols-3 gap-3'>
        {CH.map(([e, n], i) => <button key={i} type='button' onClick={() => play(i)} className='py-4 rounded-2xl bg-slate-800 border border-slate-700 text-center'><div className='text-4xl'>{e}</div><div className='text-xs mt-1'>{n}</div></button>)}
      </div>
      {last && <div className='mt-4 text-center'><div className='text-3xl'>{CH[last.me][0]} <span className='text-slate-500 text-lg'>contre</span> {CH[last.cpu][0]}</div><Msg>{last.r === 'win' ? 'Tu gagnes !' : last.r === 'lose' ? 'Tu perds. Ta série est enregistrée.' : 'Égalité, rejoue.'}</Msg></div>}
      <p className='text-[11px] text-slate-500 mt-3'>Ton score est enregistré quand tu perds : 50 points par victoire d’affilée.</p>
    </div>
  );
}
