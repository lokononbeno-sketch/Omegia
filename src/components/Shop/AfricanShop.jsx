import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronRight, Clock, Heart, MessageCircle, Minus, Package, Plus, Search, Share2, ShieldCheck, ShoppingBag, Sparkles, Store, Trash2, Truck, Zap } from 'lucide-react';
import { BOUTIQUES, CATEGORIES, COMMISSIONS, CONDITIONS, PRODUITS, SHOP } from './shopData';
import { AdinkraOrnament, AfricaEmblem, CategoryIcon, KENTE, PATTERN } from './AfricanIcons';

const fmt = (n) => Number(n).toLocaleString('fr-FR') + ' FCFA';
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const cat = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
const bout = (id) => BOUTIQUES.find((b) => b.id === id);
const prod = (id) => PRODUITS.find((p) => p.id === id);
const numero = (b) => (b && b.whatsapp) || SHOP.whatsapp;
const wa = (n, msg) => 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg);
const lieu = (b) => [b.quartier, b.ville].filter(Boolean).join(', ');
const isExample = (p) => !!(bout(p.boutique) || {}).exemple;
const load = (k, d) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage plein */ } };
const K = { cart: 'african_shop_cart_v2', favs: 'african_shop_favs_v2', orders: 'african_shop_orders_v2', buyer: 'african_shop_buyer_v2' };

const field = 'w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500';
const green = 'flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold';
const orange = 'flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold';

function Tag() {
  return <span className='ml-1.5 px-1.5 py-0.5 rounded-full bg-orange-500/15 text-orange-300 text-[10px] font-bold align-middle'>Exemple</span>;
}

function H({ children, more }) {
  return (
    <div className='mt-7 mb-3'>
      <AdinkraOrnament className='w-14 h-3 mb-1.5' />
      <div className='flex items-end justify-between'>
        <h2 className='text-lg font-bold text-white'>{children}</h2>
        {more}
      </div>
    </div>
  );
}

// Produit sans photo : une tuile aux couleurs de sa catégorie, avec son icône africaine.
function Visual({ p, big }) {
  const c = cat(p.categorie);
  return (
    <div className={`relative w-full ${big ? 'h-56' : 'h-28'} rounded-xl overflow-hidden flex items-center justify-center`} style={{ background: `linear-gradient(145deg, ${c.tint}, ${c.accent}40)` }}>
      <div className='absolute inset-0' style={{ backgroundImage: PATTERN }} />
      <span className='relative rounded-full flex items-center justify-center shadow' style={{ width: big ? 108 : 54, height: big ? 108 : 54, background: '#ffffffc0', color: c.accent }}>
        <CategoryIcon categoryId={c.id} className={big ? 'w-16 h-16' : 'w-8 h-8'} />
      </span>
      {p.badge && <span className='absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#1C1410] text-[#F2BE4B]'>{p.badge}</span>}
      {p.dispo === false && <span className='absolute inset-x-0 bottom-0 py-1 text-center text-[11px] font-bold bg-black/65 text-slate-200'>Indisponible</span>}
    </div>
  );
}

function ShopAvatar({ b, big }) {
  return (
    <span className={`flex-shrink-0 ${big ? 'w-16 h-16' : 'w-12 h-12'} rounded-2xl flex items-center justify-center text-white`} style={{ background: b.couleur }}>
      <CategoryIcon categoryId={b.categories[0]} className={big ? 'w-9 h-9' : 'w-7 h-7'} />
    </span>
  );
}

function FavButton({ id, s }) {
  const on = s.favs.includes(id);
  return (
    <button type='button' onClick={(e) => { e.stopPropagation(); s.toggleFav(id); }} aria-label={on ? 'Retirer des coups de cœur' : 'Ajouter aux coups de cœur'} className='absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center'>
      <Heart className={`w-4 h-4 ${on ? 'fill-rose-500 text-rose-500' : 'text-white'}`} />
    </button>
  );
}

function ProductCard({ p, s }) {
  const b = bout(p.boutique) || {};
  return (
    <div role='button' tabIndex={0} onClick={() => s.go('prod', p.id)} onKeyDown={(e) => { if (e.key === 'Enter') s.go('prod', p.id); }} className='relative text-left bg-slate-900 border border-slate-800 rounded-2xl p-2 hover:border-orange-500/40 cursor-pointer'>
      <Visual p={p} />
      <FavButton id={p.id} s={s} />
      <div className='mt-2 text-[13px] font-semibold text-white leading-tight'>{p.nom}</div>
      <div className='flex items-center justify-between mt-0.5'>
        <span className='text-[13px] font-bold text-orange-300'>{fmt(p.prix)}</span>
        {p.dispo !== false && <button type='button' onClick={(e) => { e.stopPropagation(); s.add(p.id); }} aria-label='Ajouter au panier' className='w-7 h-7 rounded-full bg-orange-600 flex items-center justify-center'><Plus className='w-4 h-4' /></button>}
      </div>
      <div className='text-[11px] text-slate-500 truncate'>{b.nom}{isExample(p) && <Tag />}</div>
    </div>
  );
}

function ShopCard({ b, s }) {
  return (
    <button type='button' onClick={() => s.go('shop', b.id)} className='w-full flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-3 text-left hover:border-orange-500/40'>
      <ShopAvatar b={b} />
      <span className='min-w-0 flex-1'>
        <span className='block font-semibold text-white truncate'>{b.nom}{b.exemple && <Tag />}</span>
        <span className='block text-xs text-slate-400'>{lieu(b)}</span>
        <span className='block text-xs text-slate-500 truncate'>{b.categories.map((c) => cat(c).nom).join(' · ')}</span>
      </span>
      <ChevronRight className='w-5 h-5 text-slate-500' />
    </button>
  );
}

function CategoryCard({ c, s }) {
  const n = PRODUITS.filter((p) => p.categorie === c.id).length;
  return (
    <button type='button' onClick={() => s.go('cat', c.id)} className='text-left rounded-2xl p-3 border' style={{ background: c.tint, borderColor: c.accent + '40', color: c.accent }}>
      <span className='w-11 h-11 rounded-xl bg-white/70 flex items-center justify-center'><CategoryIcon categoryId={c.id} className='w-7 h-7' /></span>
      <div className='mt-2 font-bold text-[#1E1612]'>{c.nom}</div>
      <div className='text-[11px] text-[#6E5B4E]'>{c.sous}</div>
      <div className='mt-1 text-[11px] font-bold'>{n} produit{n > 1 ? 's' : ''}</div>
    </button>
  );
}

function Chips({ active, onPick, all }) {
  return (
    <div className='flex gap-2 overflow-x-auto pb-1'>
      {all && <button type='button' onClick={() => onPick('all')} className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border ${active === 'all' ? 'bg-[#F2BE4B] border-[#F2BE4B] text-[#1C1410]' : 'bg-slate-900 border-slate-700 text-slate-300'}`}>Tout voir</button>}
      {CATEGORIES.map((c) => (
        <button key={c.id} type='button' onClick={() => onPick(c.id)} className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${c.id === active ? 'bg-orange-600 border-orange-400 text-white' : 'bg-slate-900 border-slate-700 text-slate-300'}`}><CategoryIcon categoryId={c.id} className='w-4 h-4' />{c.nom}</button>
      ))}
    </div>
  );
}

function Grid({ list, s, empty }) {
  if (!list.length) return <p className='text-sm text-slate-500 py-4'>{empty}</p>;
  return <div className='grid grid-cols-2 gap-3'>{list.map((p) => <ProductCard key={p.id} p={p} s={s} />)}</div>;
}

function Home({ s }) {
  const [f, setF] = useState('all');
  const list = PRODUITS.filter((p) => f === 'all' || p.categorie === f).slice(0, 8);
  const tiles = [[ShoppingBag, 'Panier', s.count, 'cart'], [Heart, 'Coups de cœur', s.favs.length, 'favs'], [Package, 'Commandes', s.orders.length, 'orders'], [Store, 'Vendre', 0, 'open']];
  return (
    <>
      <section className='rounded-3xl overflow-hidden border border-orange-500/20 bg-gradient-to-br from-[#2a1a12] via-slate-900 to-slate-900'>
        <div style={KENTE} />
        <div className='p-5'>
          <div className='flex items-center gap-3'><AfricaEmblem size={44} /><span className='text-[11px] font-extrabold uppercase tracking-[0.18em] text-orange-300'>African Shop · Bénin</span></div>
          <h1 className='mt-3 text-[26px] font-bold text-white leading-tight'>Les boutiques de <span className='text-orange-400 italic'>chez nous</span>, à portée de main.</h1>
          <p className='mt-2 text-sm text-slate-300'>{SHOP.slogan} Du wax, du karité et des saveurs du terroir : ajoute au panier, puis commande directement auprès du commerçant sur WhatsApp.</p>
          <button type='button' onClick={() => s.go('search')} className='mt-4 w-full flex items-center gap-2 rounded-2xl bg-slate-950/70 border border-slate-700 px-4 py-3 text-left text-sm text-slate-400'><Search className='w-4 h-4 text-orange-400' />Pagne wax, karité, Cotonou, bissap…</button>
          <div className='mt-3 flex gap-2'>
            <button type='button' onClick={() => s.go('shops')} className='flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-orange-600 text-sm font-bold'><Store className='w-4 h-4' />Les boutiques</button>
            <button type='button' onClick={() => s.go('open')} className='flex-1 py-2.5 rounded-xl bg-slate-800 text-sm font-bold'>Ouvrir ma boutique</button>
          </div>
        </div>
      </section>

      <div className='mt-3 grid grid-cols-4 gap-2'>
        {tiles.map(([Ic, l, n, v]) => (
          <button key={v} type='button' onClick={() => s.go(v)} className='relative rounded-2xl bg-slate-900 border border-slate-800 py-3 flex flex-col items-center gap-1'>
            <Ic className='w-5 h-5 text-orange-300' /><span className='text-[11px] text-slate-300'>{l}</span>
            {n > 0 && <span className='absolute top-1.5 right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-orange-600 text-[10px] font-bold flex items-center justify-center'>{n}</span>}
          </button>
        ))}
      </div>

      <div className='mt-4 rounded-2xl bg-slate-900 border border-slate-800 divide-y divide-slate-800'>
        {[[Zap, 'Commande en un clic', 'Panier ou commande immédiate', 'text-orange-300'], [MessageCircle, 'Directement sur WhatsApp', 'Ta commande arrive déjà rédigée au vendeur', 'text-emerald-300'], [ShieldCheck, 'Paiement convenu ensemble', 'Main propre ou livraison à convenir', 'text-amber-300']].map(([Ic, t, d, col]) => (
          <div key={t} className='flex items-center gap-3 px-4 py-3'><Ic className={`w-5 h-5 ${col}`} /><div><div className='text-sm font-semibold text-white'>{t}</div><div className='text-xs text-slate-400'>{d}</div></div></div>
        ))}
      </div>

      <H more={<button type='button' onClick={() => s.go('products')} className='text-xs font-bold text-orange-300'>Tout le catalogue</button>}>Explorer par univers</H>
      <div className='grid grid-cols-2 gap-3'>{CATEGORIES.map((c) => <CategoryCard key={c.id} c={c} s={s} />)}</div>

      <H>Produits à découvrir</H>
      <Chips all active={f} onPick={setF} />
      <div className='mt-3'><Grid list={list} s={s} empty='Aucun produit pour le moment.' /></div>

      <section className='mt-7 rounded-3xl overflow-hidden bg-[#1A2744] border border-[#F2BE4B]/20'>
        <div style={KENTE} />
        <div className='p-5'>
          <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2BE4B]/20 text-[#F2BE4B] text-[11px] font-extrabold uppercase tracking-wider'><Sparkles className='w-3.5 h-3.5' />Fait chez nous</span>
          <h2 className='mt-2 text-xl font-bold text-[#FAF5EC] leading-tight'>Soutiens les ateliers et les commerçants d’ici.</h2>
          <p className='mt-1 text-sm text-[#D3DCF0]'>Pagnes wax, beurre de karité, boubous brodés et saveurs maison : chaque achat fait vivre un artisan local.</p>
        </div>
      </section>

      <H more={<button type='button' onClick={() => s.go('shops')} className='text-xs font-bold text-orange-300'>Toutes</button>}>Boutiques à découvrir</H>
      <div className='space-y-2'>{BOUTIQUES.map((b) => <ShopCard key={b.id} b={b} s={s} />)}</div>

      <H>Vends sur African Shop</H>
      <div className='rounded-2xl border border-orange-500/20 bg-slate-900 p-4'>
        <p className='text-sm text-slate-300'>{SHOP.offre}</p>
        <button type='button' onClick={() => s.go('open')} className={orange + ' mt-3'}>Ouvrir ma boutique</button>
      </div>

      <H>Bientôt disponible</H>
      <div className='rounded-2xl bg-slate-900 border border-slate-800 divide-y divide-slate-800'>
        {['Paiement Mobile Money', 'Suivi de commande en direct', 'Espace vendeur complet'].map((l) => (
          <button key={l} type='button' onClick={() => s.flash(l + ' : bientôt disponible.')} className='w-full flex items-center gap-3 px-4 py-3 text-left opacity-80'><span className='flex-1 text-[15px] text-slate-200'>{l}</span><span className='px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-bold'>Bientôt</span></button>
        ))}
      </div>
      <button type='button' onClick={() => s.go('conditions')} className='mt-5 w-full text-center text-sm text-slate-400 underline'>Conditions et conseils</button>
    </>
  );
}

function ProductView({ id, s }) {
  const [q, setQ] = useState(1);
  const [copied, setCopied] = useState(false);
  const p = prod(id);
  if (!p) return <p className='text-slate-400'>Produit introuvable.</p>;
  const b = bout(p.boutique) || {};
  const dispo = p.dispo !== false;
  const msg = `Bonjour ${b.nom || ''} 👋\nJe souhaite commander :\n• ${p.nom} × ${q}\nTotal : ${fmt(p.prix * q)}\n(vu sur OMEGIA · African Shop)\nPouvez-vous me confirmer la disponibilité, le paiement et la livraison ?`;
  const share = async () => {
    const text = `Regarde « ${p.nom} » sur African Shop : ${fmt(p.prix)}.`;
    try {
      if (navigator.share) await navigator.share({ title: 'African Shop', text });
      else { await navigator.clipboard.writeText(text); setCopied(true); }
    } catch (e) { /* partage annulé */ }
  };
  const same = PRODUITS.filter((x) => x.categorie === p.categorie && x.id !== p.id).slice(0, 4);
  return (
    <div className='space-y-4'>
      <div className='relative'><Visual p={p} big /><FavButton id={p.id} s={s} /></div>
      <div>
        <h1 className='text-xl font-bold text-white'>{p.nom}</h1>
        <div className='flex items-center justify-between'>
          <span className='text-lg font-bold text-orange-300'>{fmt(p.prix)}</span>
          {dispo && p.stock > 0 && p.stock <= 10 && <span className='text-xs font-bold text-amber-300'>Plus que {p.stock} en stock</span>}
        </div>
        {p.origine && <div className='text-xs text-slate-400 mt-0.5'>{p.origine}</div>}
      </div>
      {isExample(p) && <p className='text-xs text-orange-200 bg-orange-500/10 border border-orange-500/20 rounded-xl p-2.5'>Ceci est un exemple de démonstration : il sera remplacé par de vrais produits.</p>}
      <p className='text-sm text-slate-300'>{p.description}</p>
      {b.id && (
        <button type='button' onClick={() => s.go('shop', b.id)} className='w-full flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-3 text-left'>
          <ShopAvatar b={b} /><span className='flex-1'><span className='block font-semibold text-white'>{b.nom}</span><span className='block text-xs text-slate-400'>{lieu(b)}</span></span><ChevronRight className='w-5 h-5 text-slate-500' />
        </button>
      )}
      {dispo ? (
        <>
          <div className='flex items-center justify-between'>
            <span className='text-sm text-slate-300'>Quantité</span>
            <div className='flex items-center gap-3'>
              <button type='button' onClick={() => setQ((n) => Math.max(1, n - 1))} className='w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center' aria-label='Moins'><Minus className='w-4 h-4' /></button>
              <span className='w-6 text-center font-bold'>{q}</span>
              <button type='button' onClick={() => setQ((n) => Math.min(99, n + 1))} className='w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center' aria-label='Plus'><Plus className='w-4 h-4' /></button>
            </div>
            <span className='font-bold text-white'>{fmt(p.prix * q)}</span>
          </div>
          <button type='button' onClick={() => s.add(p.id, q)} className={orange}><ShoppingBag className='w-5 h-5' />Ajouter au panier</button>
          <a href={wa(numero(b), msg)} target='_blank' rel='noreferrer' className={green}><MessageCircle className='w-5 h-5' />Commander tout de suite sur WhatsApp</a>
          <p className='text-xs text-slate-500'>Ta commande s’écrit toute seule dans WhatsApp. Le paiement et la livraison se décident avec le commerçant.</p>
        </>
      ) : <p className='text-sm text-slate-400 bg-slate-900 rounded-xl p-3'>Ce produit est indisponible pour le moment.</p>}
      <button type='button' onClick={share} className='w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-800 text-sm font-semibold'><Share2 className='w-4 h-4' />{copied ? 'Texte copié ✓' : 'Partager ce produit'}</button>
      {same.length > 0 && <><H>Dans la même catégorie</H><Grid list={same} s={s} /></>}
    </div>
  );
}

function ShopView({ id, s }) {
  const b = bout(id);
  if (!b) return <p className='text-slate-400'>Boutique introuvable.</p>;
  const ps = PRODUITS.filter((p) => p.boutique === id);
  const msg = `Bonjour ${b.nom} 👋 Je vous écris depuis OMEGIA · African Shop.`;
  return (
    <div className='space-y-3'>
      <div className='rounded-3xl overflow-hidden border border-slate-800' style={{ background: `linear-gradient(135deg, ${b.couleur}55, #0f172a)` }}>
        <div style={KENTE} />
        <div className='p-4 flex items-center gap-4'>
          <ShopAvatar b={b} big />
          <div><h1 className='text-xl font-bold text-white'>{b.nom}</h1><p className='text-sm text-slate-300'>{lieu(b)}</p></div>
        </div>
      </div>
      {b.exemple && <p className='text-xs text-orange-200 bg-orange-500/10 border border-orange-500/20 rounded-xl p-2.5'>Ceci est un exemple de démonstration : il sera remplacé par de vraies boutiques.</p>}
      <p className='text-sm text-slate-300'>{b.description}</p>
      {b.horaires && <div className='flex items-center gap-2 text-sm text-slate-300'><Clock className='w-4 h-4 text-slate-500' />{b.horaires}</div>}
      {b.livraison && <div className='flex items-center gap-2 text-sm text-slate-300'><Truck className='w-4 h-4 text-slate-500' />{b.livraison}</div>}
      <a href={wa(numero(b), msg)} target='_blank' rel='noreferrer' className={green}><MessageCircle className='w-5 h-5' />Écrire à la boutique</a>
      <H>Produits de la boutique</H>
      <Grid list={ps} s={s} empty='Cette boutique n’a pas encore publié de produit.' />
    </div>
  );
}

function SearchView({ s }) {
  const [q, setQ] = useState('');
  const n = norm(q).trim();
  const ps = n ? PRODUITS.filter((p) => norm([p.nom, p.description, p.origine, cat(p.categorie).nom, (bout(p.boutique) || {}).nom].join(' ')).includes(n)) : [];
  const bs = n ? BOUTIQUES.filter((b) => norm([b.nom, b.description, b.ville, b.quartier, b.categories.map((c) => cat(c).nom).join(' ')].join(' ')).includes(n)) : [];
  return (
    <div>
      <div className='flex items-center gap-2 rounded-full bg-slate-900 border border-slate-800 px-4 py-2.5'>
        <Search className='w-4 h-4 text-slate-500' />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder='Un produit, une boutique, un quartier…' className='flex-1 bg-transparent text-[15px] text-white placeholder-slate-500 focus:outline-none' />
      </div>
      {!n && <><p className='text-sm text-slate-500 mt-4 mb-2'>Ou choisis un univers :</p><Chips onPick={(id) => s.go('cat', id)} /></>}
      {n && !ps.length && !bs.length && <p className='text-sm text-slate-500 mt-4'>Aucun résultat. Essaie un autre mot.</p>}
      {bs.length > 0 && <><H>Boutiques</H><div className='space-y-2'>{bs.map((b) => <ShopCard key={b.id} b={b} s={s} />)}</div></>}
      {ps.length > 0 && <><H>Produits</H><Grid list={ps} s={s} /></>}
    </div>
  );
}

function CartView({ s }) {
  const [buyer, setBuyer] = useState(() => load(K.buyer, { nom: '', tel: '', ville: '', adresse: '' }));
  const set = (k, v) => setBuyer((b) => ({ ...b, [k]: v }));
  const lines = s.cart.map((x) => ({ ...x, p: prod(x.id) })).filter((x) => x.p);
  if (!lines.length) return <div className='text-center py-12'><ShoppingBag className='w-12 h-12 mx-auto text-slate-600' /><p className='mt-3 text-slate-400'>Ton panier est vide.</p><button type='button' onClick={() => s.go('products')} className='mt-4 px-5 py-2.5 rounded-xl bg-orange-600 text-sm font-bold'>Découvrir les produits</button></div>;
  const groups = BOUTIQUES.map((b) => ({ b, items: lines.filter((x) => x.p.boutique === b.id) })).filter((g) => g.items.length);
  const total = lines.reduce((t, x) => t + x.p.prix * x.q, 0);
  const ok = buyer.nom.trim().length > 1 && buyer.tel.trim().length > 5 && buyer.ville.trim().length > 1;
  const message = (g) => `Bonjour ${g.b.nom} 👋\nJe souhaite commander (vu sur OMEGIA · African Shop) :\n${g.items.map((x) => `• ${x.p.nom} × ${x.q} — ${fmt(x.p.prix * x.q)}`).join('\n')}\nTotal : ${fmt(g.items.reduce((t, x) => t + x.p.prix * x.q, 0))}\n\nNom : ${buyer.nom}\nTéléphone : ${buyer.tel}\nLivraison : ${[buyer.ville, buyer.adresse].filter(Boolean).join(', ')}\n\nPouvez-vous me confirmer la disponibilité, le paiement et la livraison ?`;
  const send = (e, g) => {
    if (!ok) { e.preventDefault(); s.flash('Remplis ton nom, ton téléphone et ta ville.'); return; }
    save(K.buyer, buyer);
    s.placeOrder(g.b.id, g.items.map((x) => ({ id: x.id, nom: x.p.nom, prix: x.p.prix, q: x.q })));
  };
  return (
    <div className='space-y-4'>
      {groups.map((g) => (
        <div key={g.b.id} className='rounded-2xl bg-slate-900 border border-slate-800 p-3'>
          <div className='flex items-center gap-2 mb-2'><ShopAvatar b={g.b} /><div className='font-semibold text-white'>{g.b.nom}{g.b.exemple && <Tag />}</div></div>
          {g.items.map((x) => (
            <div key={x.id} className='flex items-center gap-3 py-2 border-t border-slate-800'>
              <div className='w-14'><Visual p={x.p} /></div>
              <div className='flex-1 min-w-0'><div className='text-[13px] font-semibold text-white leading-tight'>{x.p.nom}</div><div className='text-xs text-orange-300'>{fmt(x.p.prix)}</div></div>
              <div className='flex items-center gap-2'>
                <button type='button' onClick={() => s.setQty(x.id, x.q - 1)} className='w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center' aria-label='Moins'>{x.q === 1 ? <Trash2 className='w-3.5 h-3.5 text-red-300' /> : <Minus className='w-3.5 h-3.5' />}</button>
                <span className='w-5 text-center text-sm font-bold'>{x.q}</span>
                <button type='button' onClick={() => s.setQty(x.id, x.q + 1)} className='w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center' aria-label='Plus'><Plus className='w-3.5 h-3.5' /></button>
              </div>
            </div>
          ))}
          <a href={wa(numero(g.b), message(g))} target='_blank' rel='noreferrer' onClick={(e) => send(e, g)} className={green + ' mt-2 ' + (ok ? '' : 'opacity-60')}><MessageCircle className='w-5 h-5' />Commander chez cette boutique</a>
        </div>
      ))}
      <div className='rounded-2xl bg-slate-900 border border-slate-800 p-3 space-y-2'>
        <div className='font-semibold text-white'>Tes informations de livraison</div>
        <input value={buyer.nom} onChange={(e) => set('nom', e.target.value)} placeholder='Ton nom' className={field} />
        <input value={buyer.tel} onChange={(e) => set('tel', e.target.value)} inputMode='tel' placeholder='+229 01 XX XX XX XX' className={field} />
        <input value={buyer.ville} onChange={(e) => set('ville', e.target.value)} placeholder='Ville (Cotonou, Porto-Novo…)' className={field} />
        <input value={buyer.adresse} onChange={(e) => set('adresse', e.target.value)} placeholder='Quartier, repère proche' className={field} />
        <p className='text-[11px] text-slate-500'>Ces informations restent sur ton téléphone et sont envoyées seulement dans le message WhatsApp au commerçant.</p>
      </div>
      <div className='flex items-center justify-between px-1'><span className='text-slate-300'>Total du panier</span><span className='text-lg font-bold text-white'>{fmt(total)}</span></div>
      <p className='text-xs text-slate-500'>Une conversation WhatsApp s’ouvre par boutique. Le paiement et la livraison se décident avec chaque commerçant.</p>
    </div>
  );
}

function FavsView({ s }) {
  const list = s.favs.map(prod).filter(Boolean);
  if (!list.length) return <div className='text-center py-12'><Heart className='w-12 h-12 mx-auto text-slate-600' /><p className='mt-3 text-slate-400'>Touche le cœur d’un produit pour le retrouver ici.</p></div>;
  return <Grid list={list} s={s} />;
}

function OrdersView({ s }) {
  if (!s.orders.length) return <div className='text-center py-12'><Package className='w-12 h-12 mx-auto text-slate-600' /><p className='mt-3 text-slate-400'>Tes commandes envoyées sur WhatsApp apparaissent ici.</p></div>;
  return (
    <div className='space-y-3'>
      {s.orders.map((o) => {
        const b = bout(o.boutique) || {};
        return (
          <div key={o.id} className='rounded-2xl bg-slate-900 border border-slate-800 p-3'>
            <div className='flex items-center justify-between'><span className='font-bold text-white'>{o.id}</span><span className='text-[11px] text-slate-500'>{new Date(o.at).toLocaleDateString('fr-FR')}</span></div>
            <div className='text-sm text-slate-300'>{b.nom}</div>
            <ul className='mt-1 text-xs text-slate-400'>{o.lines.map((l) => <li key={l.id}>• {l.nom} × {l.q}</li>)}</ul>
            <div className='mt-1 flex items-center justify-between'><span className='text-sm font-bold text-orange-300'>{fmt(o.total)}</span><span className='px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-bold'>Envoyée · en attente de réponse du commerçant</span></div>
            <a href={wa(numero(b), `Bonjour ${b.nom || ''}, je reviens vers vous au sujet de ma commande ${o.id} (African Shop).`)} target='_blank' rel='noreferrer' className='mt-2 flex items-center justify-center gap-2 py-2 rounded-xl bg-slate-800 text-sm font-semibold'><MessageCircle className='w-4 h-4' />Relancer sur WhatsApp</a>
          </div>
        );
      })}
      <p className='text-[11px] text-slate-500'>Le suivi est géré sur WhatsApp avec le commerçant : OMEGIA ne connaît pas encore l’état de livraison.</p>
    </div>
  );
}

function OpenView() {
  const [f, setF] = useState({ nom: '', lieu: '', vend: '' });
  const msg = `Bonjour African Shop, je voudrais ouvrir ma boutique.\nNom de la boutique : ${f.nom}\nVille / quartier : ${f.lieu}\nCe que je vends : ${f.vend}`;
  const steps = [['Écris-nous sur WhatsApp', 'Dis-nous qui tu es, où se situe ta boutique et ce que tu vends.'], ['Envoie tes produits', 'Pour chaque article : une belle photo, le nom, le prix en FCFA et une courte description.'], ['Ta boutique est publiée', 'Une fois vérifiée, elle apparaît sur African Shop avec ton bouton de commande direct.']];
  return (
    <div className='space-y-4'>
      <div className='rounded-3xl overflow-hidden border border-orange-500/20 bg-gradient-to-br from-[#2a1a12] to-slate-900'>
        <div style={KENTE} />
        <div className='p-4'><h1 className='text-xl font-bold text-white'>Ouvre ta boutique en 3 étapes</h1><p className='mt-1 text-sm text-slate-300'>{SHOP.offre}</p></div>
      </div>
      <div className='space-y-2'>
        {steps.map(([t, d], i) => <div key={t} className='flex gap-3 rounded-2xl bg-slate-900 border border-slate-800 p-3'><span className='w-8 h-8 flex-shrink-0 rounded-full bg-orange-600 flex items-center justify-center font-bold'>{i + 1}</span><div><div className='font-semibold text-white'>{t}</div><div className='text-xs text-slate-400'>{d}</div></div></div>)}
      </div>
      <H>Commission par vente</H>
      <div className='space-y-2'>
        {COMMISSIONS.map((c) => <div key={c.id} className='flex items-center justify-between rounded-2xl bg-slate-900 border p-3' style={{ borderColor: c.accent + '80' }}><div><div className='font-semibold text-white'>{c.nom}</div><div className='text-xs text-slate-400'>{c.plage}</div></div><div className='font-bold' style={{ color: c.accent === '#1A2744' ? '#9db4e8' : c.accent }}>{fmt(c.frais)}</div></div>)}
      </div>
      <H>Prépare ton message</H>
      <div className='space-y-2'>
        <input value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} placeholder='Nom de ta boutique' className={field} />
        <input value={f.lieu} onChange={(e) => setF({ ...f, lieu: e.target.value })} placeholder='Ville / quartier' className={field} />
        <textarea value={f.vend} onChange={(e) => setF({ ...f, vend: e.target.value })} rows={3} placeholder='Ce que tu vends' className={field} />
        <a href={wa(SHOP.whatsapp, msg)} target='_blank' rel='noreferrer' className={green}><MessageCircle className='w-5 h-5' />Écrire sur WhatsApp</a>
      </div>
      <H>À préparer</H>
      <ul className='text-sm text-slate-300 space-y-1'>
        {['Le nom de ta boutique, ton quartier et ta ville', 'Ton numéro WhatsApp professionnel pour recevoir les commandes', 'Tes horaires d’ouverture et ton mode de livraison (ou retrait sur place)', 'Les photos et les prix en FCFA de tes produits'].map((x) => <li key={x}>• {x}</li>)}
      </ul>
    </div>
  );
}

function Conditions() {
  return (
    <div className='space-y-4'>
      {CONDITIONS.map(([t, x]) => (
        <div key={t}>
          <h3 className='font-bold text-white mb-1'>{t}</h3>
          {x.split('\n').map((l, i) => <p key={i} className='text-sm text-slate-300 mb-1'>{l}</p>)}
        </div>
      ))}
    </div>
  );
}

// Marketplace d'OMEGIA (African Shop) : boutiques, produits, panier, coups de cœur, commandes par WhatsApp.
export default function AfricanShop({ onNavigate }) {
  const [stack, setStack] = useState([{ v: 'home' }]);
  const [toast, setToast] = useState('');
  const [cart, setCart] = useState(() => load(K.cart, []));
  const [favs, setFavs] = useState(() => load(K.favs, []));
  const [orders, setOrders] = useState(() => load(K.orders, []));
  const cur = stack[stack.length - 1];

  useEffect(() => save(K.cart, cart), [cart]);
  useEffect(() => save(K.favs, favs), [favs]);
  useEffect(() => save(K.orders, orders), [orders]);
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const flash = (t) => setToast(t);
  const go = (v, id) => { setToast(''); window.scrollTo(0, 0); setStack((st) => [...st, { v, id }]); };
  const back = () => { if (stack.length > 1) setStack((st) => st.slice(0, -1)); else if (onNavigate) onNavigate('feed'); };
  const add = (id, q = 1) => {
    const p = prod(id);
    if (!p || p.dispo === false) { flash('Ce produit est indisponible.'); return; }
    setCart((c) => (c.some((x) => x.id === id) ? c.map((x) => (x.id === id ? { ...x, q: Math.min(99, x.q + q) } : x)) : [...c, { id, q: Math.min(99, q) }]));
    flash('« ' + p.nom + ' » ajouté au panier');
  };
  const setQty = (id, q) => setCart((c) => (q <= 0 ? c.filter((x) => x.id !== id) : c.map((x) => (x.id === id ? { ...x, q: Math.min(99, q) } : x))));
  const toggleFav = (id) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const placeOrder = (boutique, lines) => {
    const total = lines.reduce((t, l) => t + l.prix * l.q, 0);
    const o = { id: 'AS-' + Date.now().toString(36).toUpperCase().slice(-6), at: new Date().toISOString(), boutique, lines, total };
    setOrders((x) => [o, ...x]);
    const ids = lines.map((l) => l.id);
    setCart((c) => c.filter((x) => !ids.includes(x.id)));
    flash('Commande ' + o.id + ' envoyée sur WhatsApp');
  };
  const count = cart.reduce((t, x) => t + x.q, 0);
  const s = { go, flash, add, setQty, toggleFav, placeOrder, cart, favs, orders, count };

  const TITLES = { home: 'African Shop', shops: 'Boutiques', products: 'Produits', cat: cat(cur.id).nom, shop: 'Boutique', prod: 'Produit', search: 'Chercher', conditions: 'Conditions et conseils', cart: 'Mon panier', favs: 'Coups de cœur', orders: 'Mes commandes', open: 'Ouvrir ma boutique' };

  let body = null;
  if (cur.v === 'home') body = <Home s={s} />;
  else if (cur.v === 'shops') body = <div className='space-y-2'>{BOUTIQUES.map((b) => <ShopCard key={b.id} b={b} s={s} />)}</div>;
  else if (cur.v === 'products') body = <><Chips onPick={(id) => go('cat', id)} /><div className='mt-3'><Grid list={PRODUITS} s={s} /></div></>;
  else if (cur.v === 'cat') {
    const bs = BOUTIQUES.filter((b) => b.categories.includes(cur.id));
    body = (
      <>
        <Chips active={cur.id} onPick={(id) => setStack((st) => [...st.slice(0, -1), { v: 'cat', id }])} />
        {bs.length > 0 && <><H>Boutiques</H><div className='space-y-2'>{bs.map((b) => <ShopCard key={b.id} b={b} s={s} />)}</div></>}
        <H>Produits</H>
        <Grid list={PRODUITS.filter((p) => p.categorie === cur.id)} s={s} empty='Aucun produit dans cette catégorie pour le moment.' />
      </>
    );
  } else if (cur.v === 'shop') body = <ShopView key={cur.id} id={cur.id} s={s} />;
  else if (cur.v === 'prod') body = <ProductView key={cur.id} id={cur.id} s={s} />;
  else if (cur.v === 'search') body = <SearchView s={s} />;
  else if (cur.v === 'cart') body = <CartView s={s} />;
  else if (cur.v === 'favs') body = <FavsView s={s} />;
  else if (cur.v === 'orders') body = <OrdersView s={s} />;
  else if (cur.v === 'open') body = <OpenView />;
  else if (cur.v === 'conditions') body = <Conditions />;

  return (
    <div className='max-w-xl mx-auto text-slate-100 pb-6'>
      <div className='flex items-center h-12 mb-2'>
        <button type='button' onClick={back} className='p-2 rounded-full hover:bg-slate-900' title='Retour'><ArrowLeft className='w-6 h-6' /></button>
        <h2 className='flex-1 text-center text-[17px] font-semibold text-white truncate'>{TITLES[cur.v]}</h2>
        <button type='button' onClick={() => go('search')} className='p-2 rounded-full hover:bg-slate-900' title='Chercher'><Search className='w-5 h-5' /></button>
        <button type='button' onClick={() => go('cart')} className='relative p-2 rounded-full hover:bg-slate-900' title='Panier'>
          <ShoppingBag className='w-5 h-5' />
          {count > 0 && <span className='absolute top-0 right-0 min-w-[18px] h-[18px] px-1 rounded-full bg-orange-600 text-[10px] font-bold flex items-center justify-center'>{count}</span>}
        </button>
      </div>
      {toast && <div className='mb-3 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-200 flex justify-between'><span>{toast}</span><button type='button' onClick={() => setToast('')}>✕</button></div>}
      <div className='px-2'>{body}</div>
    </div>
  );
}
