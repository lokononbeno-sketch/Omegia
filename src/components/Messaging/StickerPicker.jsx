import { useEffect, useMemo, useState } from 'react';
import { ImagePlus, Search, Star } from 'lucide-react';
import supabase from '../../lib/supabase';
import { uploadMedia } from '../../lib/utils';
import { EMOJI_GROUPS, STICKERS, stickerSrc } from './stickers';

const FAV_KEY = 'om-sticker-favorites';
const readFav = () => { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; } };

export default function StickerPicker({ me, onEmoji, onSticker, onCustom }) {
  const [tab, setTab] = useState('emoji');
  const [mine, setMine] = useState([]);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState(readFav);
  const [emojiGroup, setEmojiGroup] = useState('Tous');

  const load = async () => {
    const { data } = await supabase.from('user_stickers').select('id,url').eq('user_id', me).order('created_at', { ascending: false });
    setMine(data || []);
  };
  useEffect(() => { if (tab === 'mine') load(); }, [tab]);
  useEffect(() => { try { localStorage.setItem(FAV_KEY, JSON.stringify(favorites)); } catch {} }, [favorites]);

  const add = async (e) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f || !f.type.startsWith('image/')) return;
    setBusy(true);
    try {
      const url = await uploadMedia(f, 'stickers', me);
      const { error } = await supabase.from('user_stickers').insert({ user_id: me, url });
      if (error) throw error;
      await load();
    } catch (x) { /* l'interface reste disponible même si l'envoi échoue */ }
    setBusy(false);
  };
  const remove = async (id) => {
    await supabase.from('user_stickers').delete().eq('id', id);
    setMine((l) => l.filter((s) => s.id !== id));
  };
  const toggleFav = (id) => setFavorites((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id]);
  const filteredStickers = useMemo(() => STICKERS.filter((s) =>
    (!search || (s.t + ' ' + s.id).toLowerCase().includes(search.toLowerCase())) &&
    (tab !== 'favorites' || favorites.includes(s.id))
  ), [search, tab, favorites]);
  const filteredEmoji = useMemo(() => EMOJI_GROUPS.filter((g) =>
    (emojiGroup === 'Tous' || g.name === emojiGroup) &&
    (!search || g.list.some((e) => e.includes(search)))
  ), [search, emojiGroup]);

  const tabs = [['emoji', '😀 Emojis'], ['stickers', 'Stickers'], ['favorites', '★ Favoris'], ['mine', 'Mes stickers']];
  return (
    <div className='border-t border-slate-800 bg-slate-900'>
      <div className='flex overflow-x-auto'>
        {tabs.map(([k, l]) => <button key={k} type='button' onClick={() => setTab(k)} className={`shrink-0 px-3 py-2 text-xs font-semibold ${tab === k ? 'text-purple-300 border-b-2 border-purple-500' : 'text-slate-400'}`}>{l}</button>)}
      </div>
      <div className='px-2 pt-2'>
        <div className='flex items-center gap-2 rounded-xl bg-slate-800 px-3 py-2'>
          <Search className='w-4 h-4 text-slate-400' />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tab === 'emoji' ? 'Rechercher un emoji…' : 'Rechercher un sticker…'} className='w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500' />
        </div>
      </div>
      {tab === 'emoji' && <div className='flex gap-1 overflow-x-auto px-2 py-2'>
        {['Tous', ...EMOJI_GROUPS.map((g) => g.name)].map((name) => <button key={name} type='button' onClick={() => setEmojiGroup(name)} className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] ${emojiGroup === name ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400'}`}>{name}</button>)}
      </div>}
      <div className='h-52 overflow-y-auto p-2'>
        {tab === 'emoji' && filteredEmoji.map((g) => <div key={g.name} className='mb-2'>
          <div className='mb-1 text-[11px] text-slate-500'>{g.name}</div>
          <div className='flex flex-wrap'>{g.list.map((e, i) => <button key={g.name + i} type='button' onClick={() => onEmoji(e)} className='h-9 w-9 rounded-lg text-2xl leading-none hover:bg-slate-800'>{e}</button>)}</div>
        </div>)}
        {(tab === 'stickers' || tab === 'favorites') && <div className='grid grid-cols-4 gap-2'>
          {filteredStickers.map((s) => <div key={s.id} className='relative rounded-xl p-1 hover:bg-slate-800'>
            <button type='button' onClick={() => onSticker(s.id)} className='w-full'><img src={stickerSrc(s)} alt={s.t} className='aspect-square w-full object-contain' /></button>
            <button type='button' aria-label='Ajouter aux favoris' onClick={() => toggleFav(s.id)} className='absolute right-1 top-1 rounded-full bg-slate-950/80 p-1'><Star className={`h-3.5 w-3.5 ${favorites.includes(s.id) ? 'fill-yellow-400 text-yellow-400' : 'text-slate-400'}`} /></button>
          </div>)}
          {!filteredStickers.length && <p className='col-span-4 py-8 text-center text-xs text-slate-500'>Aucun sticker trouvé.</p>}
        </div>}
        {tab === 'mine' && <div className='grid grid-cols-4 gap-2'>
          <label className='flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-600 text-[11px] text-slate-400 hover:bg-slate-800'>
            <ImagePlus className='mb-1 h-6 w-6' />{busy ? 'Envoi…' : 'Ajouter'}
            <input type='file' accept='image/*' className='hidden' onChange={add} />
          </label>
          {mine.map((s) => <div key={s.id} className='relative'>
            <button type='button' onClick={() => onCustom(s.url)} className='w-full'><img src={s.url} alt='Sticker personnel' className='aspect-square w-full rounded-xl object-contain' /></button>
            <button type='button' onClick={() => remove(s.id)} className='absolute -right-1 -top-1 h-5 w-5 rounded-full bg-slate-700 text-[11px]'>×</button>
          </div>)}
        </div>}
      </div>
    </div>
  );
}
