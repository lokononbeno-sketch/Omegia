import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Dice5, Gamepad2, Compass, MessageCircle, Send, Trash2, Sparkles, RefreshCw, Trophy, UserRound, WandSparkles, Search, Heart, Clock3 } from 'lucide-react';
import supabase from '../../lib/supabase';
import { avatarUrl, fullName } from '../../lib/utils';

const card = 'bg-slate-900 border border-slate-800 rounded-2xl';
const field = 'w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-purple-500';
const btn = 'px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-sm font-semibold text-white';

function AvatarArt({ config = {}, size = 190 }) {
  const skin = config.skin || '#8b563b';
  const hair = config.hairColor || '#171313';
  const shirt = config.outfit || '#6d45a8';
  const shape = config.body || 'average';
  const face = config.face || 'oval';
  const hairStyle = config.hair || 'short';
  const bodyWidth = shape === 'slim' ? 68 : shape === 'large' ? 94 : 80;
  const facePath = face === 'round' ? 'M80 50 Q145 35 150 112 Q148 180 115 193 Q80 198 48 177 Q20 145 35 91 Q48 55 80 50' : face === 'square' ? 'M42 68 Q45 45 80 43 Q130 43 137 70 L132 145 Q120 188 88 190 Q51 187 42 145 Z' : 'M82 43 Q137 43 137 105 Q137 164 89 190 Q42 166 37 105 Q37 43 82 43';
  const hairPath = hairStyle === 'curly' ? 'M35 94 Q17 72 34 54 Q26 29 52 30 Q63 5 86 24 Q111 4 126 34 Q154 34 146 65 Q158 84 136 103 L130 72 Q90 47 48 78 L43 105Z' : hairStyle === 'long' ? 'M34 90 Q27 34 82 27 Q144 24 145 91 L149 181 L127 180 L128 92 Q92 60 48 89 L49 181 L30 181Z' : hairStyle === 'braids' ? 'M35 78 Q32 30 83 28 Q141 28 143 80 L150 192 L137 193 L132 91 Q89 58 47 89 L42 192 L28 192Z' : 'M36 91 Q25 39 80 29 Q135 24 145 78 L136 95 Q100 57 48 91Z';
  return <svg width={size} height={size} viewBox='0 0 180 250' role='img' aria-label='Aperçu de ton avatar'>
    <defs><linearGradient id='avatarBg' x1='0' y1='0' x2='1' y2='1'><stop stopColor='#39205d'/><stop offset='1' stopColor='#101827'/></linearGradient><linearGradient id='skinShade' x1='0' y1='0' x2='1' y2='1'><stop stopColor={skin}/><stop offset='1' stopColor='#4a2b26'/></linearGradient></defs>
    <rect width='180' height='250' rx='28' fill='url(#avatarBg)'/>
    <ellipse cx='90' cy='239' rx={bodyWidth} ry='13' fill='#070b16' opacity='.55'/>
    <path d={`M90 166 Q${90-bodyWidth/2} 164 ${90-bodyWidth/2-9} 214 L${90+bodyWidth/2+9} 214 Q${90+bodyWidth/2} 164 90 166Z`} fill={shirt}/>
    <path d='M69 152 L68 178 Q90 196 112 178 L111 151Z' fill={skin}/>
    <path d={facePath} fill='url(#skinShade)' stroke='#2b1b1b' strokeOpacity='.25' strokeWidth='2'/>
    <path d={hairPath} fill={hair}/>
    <path d='M57 111 Q68 103 78 111' fill='none' stroke='#251719' strokeWidth='4' strokeLinecap='round'/>
    <path d='M99 111 Q111 103 122 111' fill='none' stroke='#251719' strokeWidth='4' strokeLinecap='round'/>
    <ellipse cx='68' cy='124' rx='5' ry='7' fill='#17121a'/><ellipse cx='110' cy='124' rx='5' ry='7' fill='#17121a'/>
    <path d='M88 126 Q81 143 90 145' fill='none' stroke='#633b30' strokeWidth='3' strokeLinecap='round'/>
    <path d='M75 158 Q90 168 105 157' fill='none' stroke='#713b3a' strokeWidth='3' strokeLinecap='round'/>
    {config.glasses && <g fill='none' stroke='#d8d7e8' strokeWidth='3'><rect x='54' y='114' width='29' height='21' rx='7'/><rect x='96' y='114' width='29' height='21' rx='7'/><path d='M83 123h13'/></g>}
    {hairStyle === 'braids' && <g stroke={hair} strokeWidth='5' strokeLinecap='round'><path d='M43 88l-6 76M51 82l-3 92M132 83l8 82M139 91l7 70'/></g>}
    {config.accessory === 'earrings' && <g fill='#e8c36b'><circle cx='39' cy='145' r='4'/><circle cx='137' cy='145' r='4'/></g>}
    {config.accessory === 'cap' && <path d='M39 67 Q90 6 142 68 Q90 82 39 67Z' fill={shirt}/>}
  </svg>;
}

export { AvatarStudio } from './AvatarStudio';

// Ancien éditeur, remplacé par ./AvatarStudio (conservé uniquement comme référence).
// eslint-disable-next-line no-unused-vars
function LegacyAvatarStudio({ currentUser, onBack }) {
  const [cfg, setCfg] = useState({skin:'#8b563b',hairColor:'#171313',hair:'short',face:'oval',body:'average',outfit:'#6d45a8',glasses:false,accessory:'none'});
  const [busy,setBusy]=useState(false); const [message,setMessage]=useState('');
  useEffect(()=>{supabase.from('omegia_avatars').select('config').eq('user_id',currentUser.id).maybeSingle().then(({data})=>{if(data?.config)setCfg(v=>({...v,...data.config}));});},[currentUser.id]);
  const change=(k,v)=>setCfg(p=>({...p,[k]:v}));
  const svg = useMemo(()=>{
    const skin=cfg.skin, hair=cfg.hairColor, outfit=cfg.outfit;
    const face=cfg.face==='round'?'M90 39C130 39 140 76 137 119C133 163 111 185 90 191C69 185 47 163 43 119C40 76 50 39 90 39Z':cfg.face==='square'?'M48 60Q90 31 132 60L128 145Q115 183 90 190Q65 183 52 145Z':'M90 39C130 39 139 77 135 119C131 160 111 183 90 191C69 183 49 160 45 119C41 77 50 39 90 39Z';
    const hairShape=cfg.hair==='curly'?'M42 100Q19 62 49 42Q60 12 88 33Q117 12 136 45Q164 68 137 105L128 76Q89 54 50 81Z':cfg.hair==='long'?'M39 96Q33 30 90 27Q149 29 141 97L151 207H128L128 91Q90 59 51 91L51 207H29Z':cfg.hair==='braids'?'M40 96Q28 28 90 27Q151 28 140 96L153 210H139L132 91Q90 58 49 91L41 210H27Z':'M42 95Q29 36 90 27Q151 26 140 92Q102 57 49 95Z';
    const shirtShape=cfg.body==='slim'?'M90 177Q53 175 49 245H131Q127 175 90 177Z':cfg.body==='large'?'M90 174Q33 173 27 245H153Q147 173 90 174Z':'M90 175Q43 173 39 245H141Q137 173 90 175Z';
    const svgText=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 260"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#4c2b70"/><stop offset="1" stop-color="#101827"/></linearGradient><linearGradient id="s" x2="1" y2="1"><stop stop-color="${skin}"/><stop offset="1" stop-color="#4b2b25"/></linearGradient></defs><rect width="180" height="260" rx="25" fill="url(#bg)"/><path d="${shirtShape}" fill="${outfit}"/><path d="M72 150V185Q90 199 108 185V150" fill="${skin}"/><path d="${face}" fill="url(#s)"/><path d="${hairShape}" fill="${hair}"/><path d="M59 111Q70 104 79 111M101 111Q111 104 121 111" fill="none" stroke="#251719" stroke-width="4" stroke-linecap="round"/><ellipse cx="69" cy="125" rx="5" ry="7" fill="#17121a"/><ellipse cx="111" cy="125" rx="5" ry="7" fill="#17121a"/><path d="M90 128L85 145L92 147M75 159Q90 168 105 159" fill="none" stroke="#633b30" stroke-width="3" stroke-linecap="round"/>${cfg.glasses?'<g fill="none" stroke="#e4d7b8" stroke-width="3"><rect x="54" y="114" width="29" height="21" rx="7"/><rect x="97" y="114" width="29" height="21" rx="7"/><path d="M83 124h14"/></g>':''}${cfg.accessory==='earrings'?'<g fill="#f0c96d"><circle cx="43" cy="147" r="4"/><circle cx="137" cy="147" r="4"/></g>':''}${cfg.accessory==='cap'?'<path d="M36 65Q90 6 144 65Q90 83 36 65Z" fill="${outfit}"/>':''}</svg>`;
    return 'data:image/svg+xml;base64,'+btoa(svgText);
  },[cfg]);
  const save=async()=>{
    setBusy(true);setMessage('');
    try{
      const {error:e1}=await supabase.from('omegia_avatars').upsert({user_id:currentUser.id,config:cfg,updated_at:new Date().toISOString()},{onConflict:'user_id'});
      if(e1)throw e1;
      const {error:e2}=await supabase.from('profiles').update({avatar_url:svg,updated_at:new Date().toISOString()}).eq('id',currentUser.id);
      if(e2)throw e2;
      setMessage('Avatar enregistré et appliqué au profil.');
    }catch(e){setMessage('Enregistrement impossible : '+(e.message||e));}
    finally{setBusy(false);}
  };
  const options=(label,k,items)=><label className='block text-xs text-slate-400 space-y-1'><span>{label}</span><select className={field} value={cfg[k]} onChange={e=>change(k,e.target.value)}>{items.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>;
  return <div className='max-w-3xl mx-auto space-y-4 pb-8 text-slate-100'>
    <header className='flex items-center gap-2'><button onClick={onBack} className='p-2 rounded-xl bg-slate-800'><ArrowLeft size={18}/></button><div><h1 className='font-bold text-lg'>OMEGIA Avatars</h1><p className='text-xs text-slate-400'>Crée un personnage qui te ressemble.</p></div></header>
    <div className={card+' p-4 flex flex-col sm:flex-row items-center gap-4'}><AvatarArt config={cfg} size={210}/><div className='text-center sm:text-left'><div className='text-lg font-bold'>Ton personnage</div><p className='text-sm text-slate-400 mt-1'>Personnalise les traits, la silhouette, les cheveux et le style vestimentaire. L’avatar est illustré en vectoriel et peut être utilisé comme photo de profil.</p><button onClick={save} disabled={busy} className={btn+' mt-4'}>{busy?'Enregistrement…':'Enregistrer et utiliser'}</button>{message&&<p className='text-xs text-emerald-300 mt-2'>{message}</p>}</div></div>
    <div className={card+' p-4 grid grid-cols-1 sm:grid-cols-2 gap-3'}>
      {options('Carnation','skin',[['#f2c9a5','Très claire'],['#d9a47d','Claire'],['#b97850','Médium'],['#8b563b','Brune'],['#603a2b','Foncée'],['#321e19','Très foncée']])}
      {options('Forme du visage','face',[['oval','Ovale'],['round','Rond'],['square','Carré']])}
      {options('Morphologie','body',[['slim','Fine'],['average','Moyenne'],['large','Forte']])}
      {options('Coiffure','hair',[['short','Courte'],['curly','Bouclée / afro'],['long','Longue'],['braids','Tresses']])}
      {options('Couleur des cheveux','hairColor',[['#171313','Noir'],['#3b2418','Brun'],['#8b542f','Châtain'],['#d7b36a','Blond'],['#a83e46','Rouge'],['#777b8b','Gris']])}
      {options('Tenue','outfit',[['#6d45a8','Violet OMEGIA'],['#1f6a59','Vert'],['#243c70','Bleu'],['#b34e35','Terre cuite'],['#22252e','Noir'],['#e0d4bd','Crème'],['#bd8b22','Or']])}
      {options('Accessoire','accessory',[['none','Aucun'],['earrings','Boucles'],['cap','Casquette']])}
      <label className='flex items-center gap-2 text-sm text-slate-300'><input type='checkbox' checked={cfg.glasses} onChange={e=>change('glasses',e.target.checked)}/> Lunettes</label>
    </div>
    <p className='text-[11px] text-slate-500'>Les options actuelles constituent une première base d’éditeur. Des variantes de visages, vêtements et accessoires supplémentaires pourront être ajoutées sans modifier les comptes existants.</p>
  </div>;
}

export function GamesHub({ currentUser, onBack }) {
  const symbols=['🌍','⭐','🎭','🎵','⚽','🌺','🚀','🎨'];
  const [cards,setCards]=useState([]); const [picked,setPicked]=useState([]); const [matched,setMatched]=useState([]); const [moves,setMoves]=useState(0); const [started,setStarted]=useState(false); const [seconds,setSeconds]=useState(0); const [busy,setBusy]=useState(false); const [message,setMessage]=useState('');
  useEffect(()=>{if(!started||matched.length===symbols.length*2)return;const id=setInterval(()=>setSeconds(s=>s+1),1000);return()=>clearInterval(id)},[started,matched.length]);
  const start=()=>{setCards([...symbols,...symbols].sort(()=>Math.random()-.5).map((v,i)=>({id:i,value:v})));setPicked([]);setMatched([]);setMoves(0);setSeconds(0);setStarted(true);setMessage('');};
  const pick=(c)=>{if(!started||picked.length===2||picked.includes(c.id)||matched.includes(c.value))return;const next=[...picked,c.id];setPicked(next);if(next.length===2){setMoves(m=>m+1);const a=cards[next[0]],b=c;if(a.value===b.value){setMatched(m=>[...m,a.value]);setPicked([]);}}};
  useEffect(()=>{if(matched.length!==symbols.length||!started)return;setStarted(false);(async()=>{setBusy(true);const score=Math.max(0,1000-moves*35-seconds*3);const {error}=await supabase.from('omegia_game_scores').insert({user_id:currentUser.id,game_key:'memory-match',score,duration_seconds:seconds});setMessage(error?'Partie terminée. Score non synchronisé.':`Partie terminée ! Score : ${score} points.`);setBusy(false);})();},[matched.length]);
  useEffect(()=>{if(picked.length!==2)return;const id=setTimeout(()=>setPicked([]),750);return()=>clearTimeout(id)},[picked]);
  return <div className='max-w-xl mx-auto space-y-4 pb-8 text-slate-100'><header className='flex items-center gap-2'><button onClick={onBack} className='p-2 rounded-xl bg-slate-800'><ArrowLeft size={18}/></button><div><h1 className='font-bold text-lg'>OMEGIA Games</h1><p className='text-xs text-slate-400'>Mini-jeux rapides et accessibles.</p></div></header>
    <div className={card+' p-4'}><div className='flex items-center gap-2 font-semibold'><Gamepad2 className='text-purple-300'/> Memory Match</div><p className='text-xs text-slate-400 mt-1'>Retrouve les huit paires. Moins tu fais de coups et plus tu vas vite, meilleur est ton score.</p><div className='flex justify-between text-xs text-slate-300 my-3'><span>Coups : {moves}</span><span>Temps : {seconds}s</span><span>Paires : {matched.length}/{symbols.length}</span></div>
      <div className='grid grid-cols-4 gap-2'>{cards.map(c=><button key={c.id} onClick={()=>pick(c)} className={'aspect-square rounded-xl text-2xl border '+(picked.includes(c.id)||matched.includes(c.value)?'bg-purple-700 border-purple-400':'bg-slate-800 border-slate-700')}>{picked.includes(c.id)||matched.includes(c.value)?c.value:'?'}</button>)}</div>
      <div className='flex items-center gap-2 mt-4'><button className={btn} onClick={start}>{cards.length?'Recommencer':'Jouer'}</button>{message&&<span className='text-xs text-emerald-300'>{message}</span>}{busy&&<span className='text-xs text-slate-400'>Sauvegarde du score…</span>}</div>
    </div>
    <div className={card+' p-4'}><div className='flex items-center gap-2 font-semibold'><Trophy className='text-amber-300'/> Meilleurs scores</div><Leaderboard userId={currentUser.id}/></div>
  </div>;
}
function Leaderboard({userId}){const [rows,setRows]=useState([]);useEffect(()=>{(async()=>{const {data}=await supabase.from('omegia_game_scores').select('user_id,score,duration_seconds,created_at').eq('game_key','memory-match').order('score',{ascending:false}).order('duration_seconds',{ascending:true}).limit(10);const ids=[...new Set((data||[]).map(x=>x.user_id))];const {data:people}=ids.length?await supabase.from('profiles').select('id,first_name,username').in('id',ids):{data:[]};const map=new Map((people||[]).map(p=>[p.id,p]));setRows((data||[]).map(x=>({...x,person:map.get(x.user_id)})));})();},[]);return <div className='mt-2 space-y-2'>{rows.length?rows.map((r,i)=><div key={i} className='flex justify-between text-xs border-t border-slate-800 pt-2'><span>{i+1}. {r.person?.first_name||r.person?.username||'Joueur'}</span><span>{r.score} pts · {r.duration_seconds}s</span></div>):<p className='text-xs text-slate-500 mt-2'>Aucun score pour le moment.</p>}</div>;}

export function ThreadsPage({ currentUser, onBack, onOpenProfile }) {
  const [rows,setRows]=useState([]);const [body,setBody]=useState('');const [reply,setReply]=useState({});const [open,setOpen]=useState(null);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const load=async()=>{const {data}=await supabase.from('omegia_threads').select('*,author:profiles!omegia_threads_author_id_fkey(*)').order('created_at',{ascending:false}).limit(80);setRows(data||[]);};
  useEffect(()=>{load();const onDelete=()=>load();window.addEventListener('omegia-thread-deleted',onDelete);const channel=supabase.channel('omegia-threads-live').on('postgres_changes',{event:'*',schema:'public',table:'omegia_threads'},()=>load()).subscribe();return()=>{window.removeEventListener('omegia-thread-deleted',onDelete);supabase.removeChannel(channel);};},[]);
  const publish=async()=>{if(!body.trim())return;setBusy(true);setError('');const {error:e}=await supabase.from('omegia_threads').insert({body:body.trim(),author_id:currentUser.id});if(e)setError(e.message);else{setBody('');load();}setBusy(false);};
  const sendReply=async(id)=>{const text=(reply[id]||'').trim();if(!text)return;const {error:e}=await supabase.from('omegia_thread_replies').insert({thread_id:id,body:text,author_id:currentUser.id});if(e)setError(e.message);else{setReply(p=>({...p,[id]:''}));setOpen(null);load();}};
  return <div className='max-w-2xl mx-auto space-y-4 pb-8 text-slate-100'><header className='flex items-center gap-2'><button onClick={onBack} className='p-2 rounded-xl bg-slate-800'><ArrowLeft size={18}/></button><div><h1 className='font-bold text-lg'>OMEGIA Fils</h1><p className='text-xs text-slate-400'>Des idées courtes. De vraies conversations.</p></div></header>
    <div className={card+' p-3 space-y-2'}><textarea className={field+' resize-none'} rows='3' maxLength='500' value={body} onChange={e=>setBody(e.target.value)} placeholder='Qu’est-ce qui te passe par la tête ? (500 caractères)'/><div className='flex items-center justify-between'><span className='text-[11px] text-slate-500'>{body.length}/500</span><button onClick={publish} disabled={busy||!body.trim()} className={btn}>{busy?'Publication…':'Publier'}</button></div>{error&&<p className='text-xs text-red-300'>{error}</p>}</div>
    {rows.map(r=><ThreadCard key={r.id} row={r} currentUser={currentUser} reply={reply} setReply={setReply} open={open} setOpen={setOpen} sendReply={sendReply} onOpenProfile={onOpenProfile}/>)}
    {!rows.length&&<div className={card+' p-8 text-center text-sm text-slate-400'}>Aucun fil pour le moment. Lance la première discussion.</div>}
  </div>;
}
function ThreadCard({row,currentUser,reply,setReply,open,setOpen,sendReply,onOpenProfile}){const [replies,setReplies]=useState([]);useEffect(()=>{const loadReplies=()=>supabase.from('omegia_thread_replies').select('*,author:profiles!omegia_thread_replies_author_id_fkey(*)').eq('thread_id',row.id).order('created_at').then(({data})=>setReplies(data||[]));loadReplies();const channel=supabase.channel('omegia-replies-'+row.id).on('postgres_changes',{event:'*',schema:'public',table:'omegia_thread_replies',filter:'thread_id=eq.'+row.id},loadReplies).subscribe();return()=>{supabase.removeChannel(channel);};},[row.id]);const remove=async()=>{if(!confirm('Supprimer ce fil ?'))return;await supabase.from('omegia_threads').delete().eq('id',row.id);window.dispatchEvent(new Event('omegia-thread-deleted'));};return <article className={card+' p-4 space-y-3'}><div className='flex items-center gap-2'><button onClick={()=>onOpenProfile?.(row.author)}><img src={avatarUrl(row.author)} className='w-9 h-9 rounded-full object-cover' alt=''/></button><div className='flex-1 min-w-0'><button onClick={()=>onOpenProfile?.(row.author)} className='text-sm font-semibold'>{fullName(row.author)}</button><p className='text-[10px] text-slate-500'>{new Date(row.created_at).toLocaleString('fr-FR')}</p></div>{row.author_id===currentUser.id&&<button onClick={remove} aria-label='Supprimer'><Trash2 size={16} className='text-slate-500'/></button>}</div><p className='text-sm whitespace-pre-wrap break-words'>{row.body}</p><button onClick={()=>setOpen(open===row.id?null:row.id)} className='text-xs text-purple-300 flex items-center gap-1'><MessageCircle size={14}/> {replies.length} réponse(s)</button>{replies.map(x=><div key={x.id} className='ml-4 border-l border-slate-700 pl-3 text-xs'><b>{fullName(x.author)}</b><p className='text-slate-300 mt-1'>{x.body}</p></div>)}{open===row.id&&<div className='flex gap-2'><input className={field} value={reply[row.id]||''} onChange={e=>setReply(p=>({...p,[row.id]:e.target.value}))} placeholder='Répondre…' maxLength='500'/><button onClick={()=>sendReply(row.id)} className='p-2 rounded-xl bg-purple-600'><Send size={16}/></button></div>}</article>;}

export function PokesPage({ currentUser, onBack, onOpenProfile }) {
  const [query,setQuery]=useState('');const [people,setPeople]=useState([]);const [incoming,setIncoming]=useState([]);const [outgoing,setOutgoing]=useState([]);const [message,setMessage]=useState('');
  const load=async()=>{const [{data:a},{data:b}]=await Promise.all([supabase.from('omegia_pokes').select('*,sender:profiles!omegia_pokes_sender_id_fkey(*)').eq('recipient_id',currentUser.id).order('created_at',{ascending:false}).limit(30),supabase.from('omegia_pokes').select('*,recipient:profiles!omegia_pokes_recipient_id_fkey(*)').eq('sender_id',currentUser.id).order('created_at',{ascending:false}).limit(20)]);setIncoming(a||[]);setOutgoing(b||[]);};
  useEffect(()=>{load();},[]);
  const search=async(v)=>{setQuery(v);if(v.trim().length<2){setPeople([]);return;}const {data}=await supabase.from('profiles').select('*').neq('id',currentUser.id).ilike('username','%'+v.replace(/[%_]/g,'')+'%').limit(8);setPeople(data||[]);};
  const poke=async(p)=>{const {error}=await supabase.from('omegia_pokes').insert({sender_id:currentUser.id,recipient_id:p.id});setMessage(error?'Impossible d’envoyer le poke.':'Poke envoyé à '+fullName(p)+'.');setPeople([]);setQuery('');load();};
  const seen=async(id)=>{await supabase.from('omegia_pokes').update({seen_at:new Date().toISOString()}).eq('id',id);load();};
  return <div className='max-w-xl mx-auto space-y-4 pb-8 text-slate-100'><header className='flex items-center gap-2'><button onClick={onBack} className='p-2 rounded-xl bg-slate-800'><ArrowLeft size={18}/></button><div><h1 className='font-bold text-lg'>OMEGIA Pokes</h1><p className='text-xs text-slate-400'>Fais signe à tes amis.</p></div></header>
    <div className={card+' p-3'}><label className='text-xs text-slate-400'>Trouver une personne</label><input className={field+' mt-2'} value={query} onChange={e=>search(e.target.value)} placeholder='Nom ou pseudonyme…'/>{people.map(p=><div key={p.id} className='flex items-center gap-2 py-2 border-t border-slate-800 mt-2'><img src={avatarUrl(p)} className='w-9 h-9 rounded-full' alt=''/><span className='flex-1 text-sm'>{fullName(p)}</span><button onClick={()=>poke(p)} className={btn}>👋 Poke</button></div>)}{message&&<p className='text-xs text-emerald-300 mt-2'>{message}</p>}</div>
    <section className={card+' p-3'}><h2 className='font-semibold text-sm mb-2'>Pokes reçus</h2>{incoming.length?incoming.map(p=><div key={p.id} className='flex items-center gap-2 py-2 border-t border-slate-800'><img src={avatarUrl(p.sender)} className='w-9 h-9 rounded-full' alt=''/><span className='flex-1 text-xs'>{fullName(p.sender)} t’a fait signe</span>{p.seen_at? <span className='text-[10px] text-slate-500'>Vu</span>:<button onClick={()=>seen(p.id)} className='text-xs text-purple-300'>Marquer vu</button>}</div>):<p className='text-xs text-slate-500'>Aucun poke reçu.</p>}</section>
    <section className={card+' p-3'}><h2 className='font-semibold text-sm mb-2'>Envoyés récemment</h2>{outgoing.length?outgoing.map(p=><div key={p.id} className='flex items-center gap-2 py-2 border-t border-slate-800'><img src={avatarUrl(p.recipient)} className='w-8 h-8 rounded-full' alt=''/><span className='text-xs'>{fullName(p.recipient)}</span></div>):<p className='text-xs text-slate-500'>Aucun poke envoyé.</p>}</section>
  </div>;
}

export function DiscoverPage({ currentUser, onBack, onOpenProfile }) {
  const [posts,setPosts]=useState([]);const [threads,setThreads]=useState([]);const [news,setNews]=useState([]);const [term,setTerm]=useState('');
  useEffect(()=>{Promise.all([supabase.from('posts').select('*,author:profiles!author_id(*)').eq('visibility','public').order('created_at',{ascending:false}).limit(30),supabase.from('omegia_threads').select('*,author:profiles!omegia_threads_author_id_fkey(*)').order('created_at',{ascending:false}).limit(30),supabase.from('news').select('id,title,summary,source,url,published_at').order('published_at',{ascending:false}).limit(20)]).then(([a,b,c])=>{setPosts(a.data||[]);setThreads(b.data||[]);setNews(c.data||[]);});},[]);
  const tags=useMemo(()=>{const all=[...posts.map(p=>p.body||''),...threads.map(p=>p.body||'')].join(' ');return [...new Set((all.match(/#[\p{L}\p{N}_]+/gu)||[]).map(x=>x.toLowerCase()))].slice(0,12);},[posts,threads]);
  const q=term.trim().toLowerCase();const matches=(x)=>!q||String(x.body||x.title||'').toLowerCase().includes(q);
  return <div className='max-w-2xl mx-auto space-y-4 pb-8 text-slate-100'><header className='flex items-center gap-2'><button onClick={onBack} className='p-2 rounded-xl bg-slate-800'><ArrowLeft size={18}/></button><div><h1 className='font-bold text-lg'>OMEGIA Trouvailles</h1><p className='text-xs text-slate-400'>Découvre ce qui mérite ton attention.</p></div></header>
    <div className={card+' p-3'}><div className='flex gap-2 items-center'><Search size={17} className='text-slate-500'/><input className={field} value={term} onChange={e=>setTerm(e.target.value)} placeholder='Rechercher dans les découvertes…'/></div>{tags.length>0&&<div className='flex flex-wrap gap-2 mt-3'>{tags.map(t=><button key={t} onClick={()=>setTerm(t)} className='px-3 py-1 rounded-full bg-purple-500/15 text-purple-200 text-xs'>{t}</button>)}</div>}</div>
    <section><h2 className='font-semibold text-sm mb-2 flex items-center gap-2'><Sparkles size={16} className='text-amber-300'/> Fils à découvrir</h2>{threads.filter(matches).slice(0,15).map(t=><article key={t.id} className={card+' p-3 mb-2'}><div className='text-[11px] text-slate-400'>{fullName(t.author)}</div><p className='text-sm mt-1'>{t.body}</p></article>)}</section>
    <section><h2 className='font-semibold text-sm mb-2 flex items-center gap-2'><Compass size={16} className='text-cyan-300'/> Publications publiques</h2>{posts.filter(matches).slice(0,15).map(p=><article key={p.id} className={card+' p-3 mb-2'}><button onClick={()=>onOpenProfile?.(p.author)} className='text-xs text-purple-300'>{fullName(p.author)}</button><p className='text-sm mt-1'>{p.body}</p>{p.media_url&&p.media_type==='image'&&<img src={p.media_url} alt='' className='mt-2 max-h-64 rounded-xl object-cover'/>}</article>)}</section>
    <section><h2 className='font-semibold text-sm mb-2'>Actualités</h2>{news.filter(matches).slice(0,12).map(n=><a key={n.id} href={n.url} target='_blank' rel='noreferrer' className={card+' p-3 mb-2 block'}><div className='text-sm font-semibold'>{n.title}</div><p className='text-xs text-slate-400 mt-1'>{n.summary}</p><span className='text-[10px] text-cyan-300'>{n.source}</span></a>)}</section>
  </div>;
}
