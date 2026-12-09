// Avatars OMEGIA : personnage vectoriel avec ombrages, généré à partir d'une configuration.
// Toutes les valeurs sont vérifiées (cleanAvatar) : une configuration abîmée ne peut pas casser l'image.
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const x = rgb(a);
  const y = rgb(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

export const SKINS = ['#f6d5bd', '#efc19b', '#e0a679', '#c98a5e', '#b27048', '#955a3a', '#7a4630', '#5e3524', '#47281c', '#2f1b14'];
export const HAIR_COLORS = ['#0f0c0b', '#2a1a12', '#4a2c1c', '#7a4b2a', '#a8723c', '#d9b56a', '#c2562f', '#8f2d3a', '#8c8f99', '#e9e6e1', '#3b6fb6', '#7b4bb8'];
export const EYE_COLORS = ['#2b1810', '#5a3520', '#7a5a2a', '#4e7a4f', '#5f86a8', '#3f5f9a'];
export const LIP_COLORS = ['#a8505a', '#8e3b3f', '#6b2f33', '#c46a6a', '#4a2a2a'];
export const CLOTH_COLORS = ['#6d45a8', '#1f6a59', '#243c70', '#b34e35', '#22252e', '#e0d4bd', '#bd8b22', '#b0386b', '#c9a227', '#2e7d32', '#e8e8e8', '#7a1f2b'];

export const BGS = [
  { id: 'violet', label: 'Violet', a: '#4c2b70', b: '#101827' },
  { id: 'ocean', label: 'Océan', a: '#0f4c75', b: '#0b1626' },
  { id: 'sunset', label: 'Soleil', a: '#c2512f', b: '#3a1245' },
  { id: 'forest', label: 'Forêt', a: '#1f6a59', b: '#08140f' },
  { id: 'gold', label: 'Or', a: '#b88a2a', b: '#2a1d08' },
  { id: 'rose', label: 'Rose', a: '#b0386b', b: '#2a1020' },
  { id: 'night', label: 'Nuit', a: '#232a3f', b: '#0a0d18' },
  { id: 'sand', label: 'Sable', a: '#d8c3a0', b: '#8a6a48' },
];

export const OPTIONS = {
  face: [['oval', 'Ovale'], ['round', 'Rond'], ['square', 'Carré'], ['heart', 'Cœur'], ['long', 'Allongé']],
  body: [['slim', 'Fine'], ['average', 'Moyenne'], ['large', 'Forte']],
  age: [['young', 'Jeune'], ['adult', 'Adulte'], ['elder', 'Aîné(e)']],
  eyes: [['almond', 'Amande'], ['round', 'Ronds'], ['wide', 'Grands'], ['hooded', 'Mi-clos']],
  brows: [['thin', 'Fins'], ['normal', 'Normaux'], ['thick', 'Épais']],
  nose: [['small', 'Petit'], ['medium', 'Moyen'], ['wide', 'Large']],
  mouth: [['soft', 'Douce'], ['smile', 'Sourire'], ['full', 'Charnue'], ['neutral', 'Neutre']],
  hair: [['bald', 'Rasée'], ['crop', 'Courte'], ['afro', 'Afro'], ['coils', 'Boucles serrées'], ['locs', 'Locks'], ['braids', 'Tresses'], ['cornrows', 'Nattes collées'], ['knots', 'Bantu knots'], ['puff', 'Chignon haut'], ['curly', 'Bouclée'], ['long', 'Longue lisse'], ['bob', 'Carré'], ['hijab', 'Hijab'], ['wrap', 'Foulard (gélé)'], ['twists', 'Twists'], ['boxbraids', 'Longues tresses'], ['halfup', 'Demi-chignon bouclé'], ['tapered', 'Petit afro']],
  beard: [['none', 'Aucune'], ['stubble', 'Barbe de 3 jours'], ['moustache', 'Moustache'], ['short', 'Barbe courte'], ['full', 'Grande barbe']],
  glasses: [['none', 'Aucune'], ['round', 'Rondes'], ['square', 'Carrées'], ['sun', 'Soleil']],
  earrings: [['none', 'Aucune'], ['studs', 'Puces'], ['hoops', 'Créoles']],
  hat: [['none', 'Aucun'], ['cap', 'Casquette'], ['band', 'Bandeau'], ['dots', 'Bandeau à pois']],
  outfitType: [['tee', 'T-shirt'], ['hoodie', 'Sweat'], ['boubou', 'Boubou'], ['wax', 'Pagne wax'], ['suit', 'Costume'], ['dress', 'Robe'], ['denim', 'Veste en jean'], ['stripe', 'Robe rayée'], ['tiedye', 'Tie-dye (adiré)'], ['crochet', 'Crochet'], ['tank', 'Débardeur côtelé']],
  necklace: [['none', 'Aucun'], ['chain', 'Chaîne fine'], ['star', 'Étoile'], ['cross', 'Croix'], ['pendant', 'Pendentif triangle']],
};

export const DEFAULT_AVATAR = {
  skin: '#7a4630', face: 'oval', body: 'average', age: 'adult', eyes: 'almond', eyeColor: '#2b1810', brows: 'normal', nose: 'medium', mouth: 'smile', lip: '#8e3b3f',
  blush: true, freckles: false, mole: false,
  hair: 'crop', hairColor: '#0f0c0b', wrap: '#bd8b22', beard: 'none', glasses: 'none', earrings: 'none', hat: 'none',
  outfitType: 'tee', outfit: '#6d45a8', outfit2: '#c9a227', bg: 'violet', beads: false, necklace: 'none',
};

const HEX = /^#[0-9a-f]{6}$/i;
const COLOR_KEYS = ['skin', 'eyeColor', 'lip', 'hairColor', 'wrap', 'outfit', 'outfit2'];

export function cleanAvatar(raw) {
  const c = { ...DEFAULT_AVATAR, ...(raw && typeof raw === 'object' ? raw : {}) };
  // anciennes configurations
  if (c.hair === 'short') c.hair = 'crop';
  if (c.glasses === true) c.glasses = 'round';
  if (c.glasses === false) c.glasses = 'none';
  if (c.accessory === 'earrings' && (!raw || !raw.earrings)) c.earrings = 'studs';
  if (c.accessory === 'cap' && (!raw || !raw.hat)) c.hat = 'cap';
  delete c.accessory;
  Object.keys(OPTIONS).forEach((k) => {
    if (!OPTIONS[k].some(([v]) => v === c[k])) c[k] = DEFAULT_AVATAR[k];
  });
  COLOR_KEYS.forEach((k) => {
    if (typeof c[k] !== 'string' || !HEX.test(c[k])) c[k] = DEFAULT_AVATAR[k];
  });
  if (!BGS.some((b) => b.id === c.bg)) c.bg = DEFAULT_AVATAR.bg;
  c.blush = !!c.blush;
  c.freckles = !!c.freckles;
  c.mole = !!c.mole;
  c.beads = !!c.beads;
  return c;
}

const FACES = {
  oval: 'M100 38 C142 38 154 74 152 112 C150 152 128 188 100 192 C72 188 50 152 48 112 C46 74 58 38 100 38Z',
  round: 'M100 44 C146 44 158 84 154 122 C150 164 128 190 100 192 C72 190 50 164 46 122 C42 84 54 44 100 44Z',
  square: 'M56 56 C70 40 130 40 144 56 L152 118 C150 160 134 190 100 192 C66 190 50 160 48 118Z',
  heart: 'M100 46 C132 36 156 56 154 100 C152 140 128 186 100 194 C72 186 48 140 46 100 C44 56 68 36 100 46Z',
  long: 'M100 30 C138 30 150 66 148 108 C146 156 126 196 100 200 C74 196 54 156 52 108 C50 66 62 30 100 30Z',
};

const arc = (n, cx, cy, rad, a0, a1, r, fill) => Array.from({ length: n }, (_, i) => {
  const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
  return `<circle cx='${(cx + rad * Math.cos(a)).toFixed(1)}' cy='${(cy + rad * Math.sin(a)).toFixed(1)}' r='${r}' fill='${fill}'/>`;
}).join('');

export function avatarSvg(raw) {
  const c = cleanAvatar(raw);
  const skin = c.skin;
  const hi = mix(skin, '#ffffff', 0.18);
  const lo = mix(skin, '#000000', 0.28);
  const hair = c.hairColor;
  const hairHi = mix(hair, '#ffffff', 0.28);
  const bg = BGS.find((b) => b.id === c.bg) || BGS[0];
  const w = { slim: 58, average: 72, large: 90 }[c.body];
  const ey = 118;

  const defs = `<defs><linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${bg.a}'/><stop offset='1' stop-color='${bg.b}'/></linearGradient>`
    + `<radialGradient id='sk' cx='.42' cy='.38' r='.75'><stop offset='0' stop-color='${hi}'/><stop offset='.55' stop-color='${skin}'/><stop offset='1' stop-color='${lo}'/></radialGradient>`
    + `<linearGradient id='nk' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${lo}'/><stop offset='1' stop-color='${skin}'/></linearGradient>`
    + `<pattern id='wax' width='18' height='18' patternUnits='userSpaceOnUse'><rect width='18' height='18' fill='${c.outfit}'/><circle cx='9' cy='9' r='5' fill='${c.outfit2}'/><circle cx='9' cy='9' r='2' fill='${c.outfit}'/><path d='M0 0L4 4M18 0L14 4M0 18L4 14M18 18L14 14' stroke='${c.outfit2}' stroke-width='2'/></pattern></defs>`;

  // Cheveux : back = derrière la tête, front = devant le front, strands = mèches devant les épaules
  const cap = `<path d='M50 90 C44 44 74 30 100 30 C126 30 156 44 150 90 C142 66 124 56 100 56 C76 56 58 66 50 90Z' fill='${hair}'/><path d='M70 44 C84 36 104 34 124 40' stroke='${hairHi}' stroke-width='3' fill='none' opacity='.5' stroke-linecap='round'/>`;
  const afroFront = `<path d='M52 84 C52 56 76 46 100 46 C124 46 148 56 148 84 C140 66 122 60 100 60 C78 60 60 66 52 84Z' fill='${hair}'/>`;
  let back = '';
  let front = '';
  let strands = '';
  switch (c.hair) {
    case 'crop': front = cap; break;
    case 'afro':
      back = `<ellipse cx='100' cy='76' rx='70' ry='62' fill='${hair}'/>${arc(14, 100, 80, 66, 170, 370, 13, hair)}`;
      front = afroFront; break;
    case 'coils':
      back = `${arc(11, 100, 80, 62, 175, 365, 19, hair)}<ellipse cx='100' cy='74' rx='58' ry='46' fill='${hair}'/>`;
      front = afroFront; break;
    case 'locs':
      back = [40, 50, 60, 140, 150, 160].map((x) => `<rect x='${x - 5}' y='60' width='10' height='${120 + Math.abs(x - 100) * 0.5}' rx='5' fill='${hair}'/>`).join('');
      front = cap; break;
    case 'braids':
      back = `<path d='M44 100 C36 44 70 24 100 24 C130 24 164 44 156 100Z' fill='${hair}'/>`;
      front = cap;
      strands = [40, 48, 152, 160].map((x) => `<path d='M${x} 70 L${x + (x < 100 ? -6 : 6)} 232' stroke='${hair}' stroke-width='9' stroke-dasharray='6 2.5' stroke-linecap='round' fill='none'/>`).join('');
      break;
    case 'cornrows':
      front = cap + [-36, -18, 0, 18, 36].map((o) => `<path d='M${100 + o} 58 Q${100 + o * 1.25} 44 ${100 + o * 1.5} 34' stroke='${hairHi}' stroke-width='2.2' fill='none' opacity='.55'/>`).join(''); break;
    case 'knots':
      front = cap + arc(7, 100, 52, 52, 200, 340, 8, hair); break;
    case 'puff':
      back = `<circle cx='100' cy='24' r='26' fill='${hair}'/>`;
      front = cap; break;
    case 'curly':
      front = cap + arc(11, 100, 78, 50, 180, 360, 10, hair); break;
    case 'long':
      back = `<path d='M44 96 C36 40 68 24 100 24 C132 24 164 40 156 96 L164 230 L36 230Z' fill='${hair}'/>`;
      front = `<path d='M50 92 C46 46 78 32 102 32 C132 32 154 48 150 92 C146 72 130 62 110 58 C96 70 70 76 50 92Z' fill='${hair}'/>`;
      strands = `<path d='M46 100 L38 232 L64 232 L60 120Z' fill='${hair}'/><path d='M154 100 L162 232 L136 232 L140 120Z' fill='${hair}'/>`; break;
    case 'bob':
      back = `<path d='M44 96 C36 40 68 24 100 24 C132 24 164 40 156 96 L160 160 Q150 176 134 166 L60 166 Q50 176 40 160Z' fill='${hair}'/>`;
      front = `<path d='M50 92 C46 46 78 32 102 32 C132 32 154 48 150 92 C146 72 130 62 110 58 C96 70 70 76 50 92Z' fill='${hair}'/>`; break;
    case 'twists':
      back = `<path d='M44 100 C36 44 70 24 100 24 C130 24 164 44 156 100 L162 196 L38 196Z' fill='${hair}'/>`;
      front = cap;
      strands = [36, 45, 54, 146, 155, 164].map((x) => `<path d='M${x} 80 Q${x + (x < 100 ? -4 : 4)} 150 ${x + (x < 100 ? -8 : 8)} 210' stroke='${hair}' stroke-width='11' stroke-dasharray='3 2' stroke-linecap='round' fill='none'/>`).join('');
      break;
    case 'boxbraids':
      back = `<path d='M44 100 C36 44 70 24 100 24 C130 24 164 44 156 100 L160 250 L40 250Z' fill='${hair}'/>`;
      front = cap;
      strands = [36, 45, 54, 146, 155, 164].map((x) => `<path d='M${x} 70 L${x + (x < 100 ? -6 : 6)} 252' stroke='${hairHi}' stroke-width='8' stroke-dasharray='5 2' stroke-linecap='round' fill='none' opacity='.9'/>`).join('');
      break;
    case 'halfup':
      back = `<circle cx='100' cy='22' r='28' fill='${hair}'/>${arc(9, 100, 22, 28, 0, 360, 9, hair)}<path d='M44 100 C36 50 70 30 100 30 C130 30 164 50 156 100 L160 196 L40 196Z' fill='${hair}'/>`;
      front = cap + arc(9, 100, 74, 52, 185, 355, 8, hair);
      strands = [118, 138, 158, 178].map((y) => `<circle cx='${42 - (y - 118) / 20}' cy='${y}' r='12' fill='${hair}'/><circle cx='${158 + (y - 118) / 20}' cy='${y}' r='12' fill='${hair}'/>`).join('');
      break;
    case 'tapered':
      back = `<ellipse cx='100' cy='70' rx='52' ry='40' fill='${hair}'/>${arc(10, 100, 74, 50, 175, 365, 9, hair)}`;
      front = afroFront;
      break;
    case 'hijab':
      back = `<path d='M38 118 C32 50 66 20 100 20 C134 20 168 50 162 118 L172 232 L28 232Z' fill='${c.wrap}'/>`;
      front = `<path d='M46 100 C44 48 74 36 100 36 C126 36 156 48 154 100 C146 74 126 60 100 60 C74 60 54 74 46 100Z' fill='${c.wrap}'/><path d='M56 84 Q100 52 144 84' stroke='${mix(c.wrap, '#000000', 0.25)}' fill='none' stroke-width='2' opacity='.6'/>`;
      strands = `<path d='M56 164 C64 196 136 196 144 164 L176 236 L24 236Z' fill='${mix(c.wrap, '#000000', 0.1)}'/>`; break;
    case 'wrap':
      front = `<path d='M50 88 C40 44 64 8 112 12 C154 16 164 56 150 88 C142 62 124 54 100 54 C76 54 58 62 50 88Z' fill='${c.wrap}'/><path d='M64 40 Q100 22 140 36 M58 56 Q100 34 146 52' stroke='${mix(c.wrap, '#ffffff', 0.3)}' stroke-width='3' fill='none' opacity='.7'/><path d='M120 14 C140 -2 160 12 146 26 C136 22 128 22 120 14Z' fill='${c.wrap}'/>`; break;
    default: break;
  }

  if (c.beads && ['braids', 'boxbraids', 'twists', 'cornrows', 'knots', 'halfup'].includes(c.hair)) {
    strands += [[41, 90], [40, 124], [38, 158], [36, 192], [159, 90], [160, 124], [162, 158], [164, 192], [58, 52], [142, 52]]
      .map(([x, y]) => `<rect x='${x - 3.5}' y='${y}' width='7' height='9' rx='3' fill='#f4efe6' stroke='#cfc6b8' stroke-width='.8'/>`).join('');
  }

  // Corps et tenue
  const torso = `M${100 - w - 12} 262 C${100 - w - 10} 222 ${100 - w * 0.5} 206 100 204 C${100 + w * 0.5} 206 ${100 + w + 10} 222 ${100 + w + 12} 262Z`;
  const dark = mix(c.outfit, '#000000', 0.3);
  const neck = `<path d='M84 168 L84 208 Q100 220 116 208 L116 168Z' fill='url(#nk)'/>`;
  let body;
  switch (c.outfitType) {
    case 'hoodie':
      body = `<path d='${torso}' fill='${c.outfit}'/><path d='M66 208 Q100 238 134 208 L142 228 Q100 256 58 228Z' fill='${mix(c.outfit, '#000000', 0.18)}'/><path d='M84 208 Q100 228 116 208 Q100 214 84 208Z' fill='url(#nk)'/><path d='M92 228 L90 252M108 228 L110 252' stroke='#e8e8e8' stroke-width='2.5' stroke-linecap='round'/>`; break;
    case 'boubou':
      body = `<path d='${torso}' fill='${c.outfit}'/><path d='M76 206 Q100 240 124 206' stroke='${c.outfit2}' stroke-width='5' fill='none'/><path d='M100 234 L100 262' stroke='${c.outfit2}' stroke-width='3'/><path d='M82 206 Q100 232 118 206 Q100 214 82 206Z' fill='url(#nk)'/>`; break;
    case 'wax':
      body = `<path d='${torso}' fill='url(#wax)'/><path d='M82 206 Q100 232 118 206 Q100 214 82 206Z' fill='url(#nk)'/><path d='M82 206 Q100 232 118 206' stroke='${dark}' stroke-width='3' fill='none'/>`; break;
    case 'suit':
      body = `<path d='${torso}' fill='${c.outfit}'/><path d='M84 206 L100 252 L116 206 Q100 214 84 206Z' fill='#f4f4f4'/><path d='M100 216 L95 234 L100 254 L105 234Z' fill='${c.outfit2}'/><path d='M84 206 L68 252M116 206 L132 252' stroke='${dark}' stroke-width='3' fill='none'/>`; break;
    case 'denim':
      body = `<path d='${torso}' fill='#3f68ad'/><path d='M84 206 L100 262 L116 206 Q100 232 84 206Z' fill='${c.outfit}'/><path d='M82 206 Q100 232 118 206 Q100 214 82 206Z' fill='url(#nk)'/><path d='M82 206 L98 232 L100 262M118 206 L102 232 L100 262' stroke='#27447a' stroke-width='3' fill='none'/><path d='M${100 - w + 6} 236 L${100 - w * 0.4} 236M${100 + w - 6} 236 L${100 + w * 0.4} 236' stroke='#27447a' stroke-width='2' opacity='.6'/>`; break;
    case 'stripe':
      body = `<clipPath id='tc'><path d='${torso}'/></clipPath><g clip-path='url(#tc)'><rect x='0' y='200' width='200' height='70' fill='${c.outfit}'/><rect x='0' y='214' width='200' height='11' fill='${c.outfit2}'/><rect x='0' y='236' width='200' height='11' fill='${c.outfit2}'/><rect x='0' y='258' width='200' height='11' fill='${c.outfit2}'/></g><path d='M82 206 Q100 232 118 206 Q100 214 82 206Z' fill='url(#nk)'/>`; break;
    case 'tiedye':
      body = `<clipPath id='tc'><path d='${torso}'/></clipPath><g clip-path='url(#tc)'><rect x='0' y='200' width='200' height='70' fill='${c.outfit}'/><ellipse cx='84' cy='230' rx='16' ry='20' fill='${c.outfit2}' opacity='.75'/><ellipse cx='122' cy='224' rx='13' ry='18' fill='${c.outfit2}' opacity='.65'/><ellipse cx='100' cy='254' rx='24' ry='12' fill='${c.outfit2}' opacity='.7'/><ellipse cx='60' cy='252' rx='12' ry='10' fill='${c.outfit2}' opacity='.6'/><ellipse cx='142' cy='250' rx='12' ry='10' fill='${c.outfit2}' opacity='.6'/></g><path d='M82 206 Q100 232 118 206 Q100 214 82 206Z' fill='url(#nk)'/>`; break;
    case 'crochet':
      body = `<clipPath id='tc'><path d='${torso}'/></clipPath><g clip-path='url(#tc)'><rect x='0' y='200' width='200' height='70' fill='${c.outfit}'/>${Array.from({ length: 36 }, (_, i) => `<circle cx='${30 + (i % 9) * 17}' cy='${216 + Math.floor(i / 9) * 14}' r='4' fill='${c.outfit2}' opacity='.8'/>`).join('')}</g><path d='M76 206 Q100 240 124 206 Q100 214 76 206Z' fill='url(#nk)'/>`; break;
    case 'tank':
      body = `<path d='${torso}' fill='${skin}'/><path d='M${100 - w * 0.55} 262 L${100 - w * 0.42} 214 Q100 252 ${100 + w * 0.42} 214 L${100 + w * 0.55} 262Z' fill='${c.outfit}'/><path d='M${100 - w * 0.3} 236 L${100 - w * 0.3} 262M${100 - w * 0.1} 242 L${100 - w * 0.1} 262M${100 + w * 0.1} 242 L${100 + w * 0.1} 262M${100 + w * 0.3} 236 L${100 + w * 0.3} 262' stroke='${dark}' stroke-width='1.4' opacity='.35'/><path d='M80 208 Q100 240 120 208 Q100 214 80 208Z' fill='url(#nk)'/>`; break;
    case 'dress':
      body = `<path d='${torso}' fill='${c.outfit}'/><path d='M74 206 Q100 246 126 206 Q100 216 74 206Z' fill='url(#nk)'/><circle cx='100' cy='236' r='3.2' fill='${c.outfit2}'/>`; break;
    default:
      body = `<path d='${torso}' fill='${c.outfit}'/><path d='M82 206 Q100 232 118 206 Q100 214 82 206Z' fill='url(#nk)'/><path d='M82 206 Q100 232 118 206' stroke='${dark}' stroke-width='3' fill='none'/>`;
  }

  // Visage
  const ears = `<ellipse cx='47' cy='124' rx='8' ry='14' fill='${skin}'/><ellipse cx='153' cy='124' rx='8' ry='14' fill='${skin}'/>`;
  const chinShadow = `<ellipse cx='100' cy='186' rx='34' ry='9' fill='#000' opacity='.18'/>`;
  const blush = c.blush ? `<ellipse cx='66' cy='150' rx='13' ry='8' fill='#e0707a' opacity='.16'/><ellipse cx='134' cy='150' rx='13' ry='8' fill='#e0707a' opacity='.16'/>` : '';
  const freckles = c.freckles ? [[78, 140], [86, 144], [72, 146], [92, 140], [122, 140], [114, 144], [128, 146], [108, 140]].map(([x, y]) => `<circle cx='${x}' cy='${y}' r='1.4' fill='${lo}' opacity='.55'/>`).join('') : '';
  const mole = c.mole ? `<circle cx='118' cy='158' r='1.8' fill='#2a1612'/>` : '';
  let age = '';
  if (c.age === 'elder') {
    age = `<path d='M72 74 Q100 70 128 74M76 82 Q100 78 124 82' stroke='${lo}' stroke-width='1.6' fill='none' opacity='.35'/><path d='M52 114 l-6 -2M52 120 l-7 1M148 114 l6 -2M148 120 l7 1' stroke='${lo}' stroke-width='1.4' opacity='.4'/><path d='M80 140 Q76 156 82 168M120 140 Q124 156 118 168' stroke='${lo}' stroke-width='1.8' fill='none' opacity='.35'/>`;
  } else if (c.age === 'adult') {
    age = `<path d='M80 142 Q77 154 82 164M120 142 Q123 154 118 164' stroke='${lo}' stroke-width='1.2' fill='none' opacity='.22'/>`;
  }
  const bd = hair;
  const beard = {
    none: '',
    stubble: `<path d='M54 128 C54 176 80 196 100 196 C120 196 146 176 146 128 C142 150 128 158 100 158 C72 158 58 150 54 128Z' fill='${bd}' opacity='.28'/>`,
    moustache: `<path d='M76 160 Q88 152 100 156 Q112 152 124 160 Q112 164 100 162 Q88 164 76 160Z' fill='${bd}'/>`,
    short: `<path d='M54 128 C54 176 80 196 100 196 C120 196 146 176 146 128 C142 150 128 158 100 158 C72 158 58 150 54 128Z' fill='${bd}'/>`,
    full: `<path d='M50 120 C46 182 76 210 100 210 C124 210 154 182 150 120 C146 150 128 156 100 156 C72 156 54 150 50 120Z' fill='${bd}'/>`,
  }[c.beard];

  const E = { almond: [12, 6.5], round: [10.5, 8.5], wide: [13, 7.5], hooded: [12, 5.2] }[c.eyes];
  const eye = (cx) => `<ellipse cx='${cx}' cy='${ey}' rx='${E[0]}' ry='${E[1]}' fill='#fbf8f4'/><circle cx='${cx}' cy='${ey}' r='${Math.min(E[1] - 0.6, 5.6)}' fill='${c.eyeColor}'/><circle cx='${cx}' cy='${ey}' r='2.4' fill='#0b0808'/><circle cx='${cx + 1.8}' cy='${ey - 1.8}' r='1.2' fill='#fff'/><path d='M${cx - E[0] - 1} ${ey} Q${cx} ${ey - E[1] - 3} ${cx + E[0] + 1} ${ey}' fill='none' stroke='#1a0f0d' stroke-width='2.4' stroke-linecap='round'/><path d='M${cx - E[0]} ${ey + 1} Q${cx} ${ey + E[1] + 1} ${cx + E[0]} ${ey + 1}' fill='none' stroke='${lo}' stroke-width='1' opacity='.6'/>`;
  const bw = { thin: 2.2, normal: 3.6, thick: 5.6 }[c.brows];
  const bc = mix(hair, '#000000', 0.2);
  const brows = `<path d='M59 101 Q72 94 85 99M115 99 Q128 94 141 101' stroke='${bc}' stroke-width='${bw}' fill='none' stroke-linecap='round'/>`;
  const nose = {
    small: `<path d='M100 124 Q95 142 93 147 Q100 151 107 147 Q105 142 100 124' fill='none' stroke='${lo}' stroke-width='2' opacity='.7' stroke-linecap='round'/>`,
    medium: `<path d='M100 122 Q93 142 90 148 Q100 154 110 148 Q107 142 100 122' fill='none' stroke='${lo}' stroke-width='2' opacity='.7' stroke-linecap='round'/>`,
    wide: `<path d='M100 124 Q92 142 86 149 Q100 157 114 149 Q108 142 100 124' fill='none' stroke='${lo}' stroke-width='2' opacity='.7' stroke-linecap='round'/>`,
  }[c.nose] + `<ellipse cx='${c.nose === 'wide' ? 92 : 94}' cy='149' rx='3' ry='1.8' fill='${lo}' opacity='.8'/><ellipse cx='${c.nose === 'wide' ? 108 : 106}' cy='149' rx='3' ry='1.8' fill='${lo}' opacity='.8'/><ellipse cx='100' cy='134' rx='2.5' ry='7' fill='#fff' opacity='.12'/>`;
  const ld = mix(c.lip, '#000000', 0.4);
  const mouth = {
    soft: `<path d='M82 167 Q91 160 100 163 Q109 160 118 167 Q109 178 100 179 Q91 178 82 167Z' fill='${c.lip}'/><path d='M82 167 Q100 172 118 167' stroke='${ld}' stroke-width='1.6' fill='none'/>`,
    smile: `<path d='M80 165 Q100 190 120 165 Q100 171 80 165Z' fill='#fbf6f0'/><path d='M80 165 Q100 190 120 165' fill='none' stroke='${ld}' stroke-width='3' stroke-linecap='round'/><path d='M79 164 Q100 172 121 164' fill='none' stroke='${c.lip}' stroke-width='3' stroke-linecap='round'/>`,
    full: `<path d='M80 168 Q90 157 100 162 Q110 157 120 168 Q110 184 100 185 Q90 184 80 168Z' fill='${c.lip}'/><path d='M80 168 Q100 174 120 168' stroke='${ld}' stroke-width='1.8' fill='none'/><ellipse cx='100' cy='178' rx='9' ry='2.2' fill='${mix(c.lip, '#ffffff', 0.25)}' opacity='.5'/>`,
    neutral: `<path d='M84 168 Q100 172 116 168' fill='none' stroke='${c.lip}' stroke-width='3.4' stroke-linecap='round'/>`,
  }[c.mouth];

  const frame = '#2a2a33';
  const glasses = {
    none: '',
    round: `<g fill='#ffffff' fill-opacity='.08' stroke='${frame}' stroke-width='2.6'><circle cx='72' cy='${ey}' r='16'/><circle cx='128' cy='${ey}' r='16'/></g><path d='M88 116 Q100 111 112 116M56 116 L47 114M144 116 L153 114' stroke='${frame}' stroke-width='2.4' fill='none'/>`,
    square: `<g fill='#ffffff' fill-opacity='.08' stroke='${frame}' stroke-width='2.6'><rect x='55' y='106' width='34' height='24' rx='6'/><rect x='111' y='106' width='34' height='24' rx='6'/></g><path d='M89 114 L111 114M55 114 L47 112M145 114 L153 112' stroke='${frame}' stroke-width='2.4' fill='none'/>`,
    sun: `<g fill='#111' fill-opacity='.85' stroke='${frame}' stroke-width='2.6'><rect x='55' y='106' width='34' height='24' rx='8'/><rect x='111' y='106' width='34' height='24' rx='8'/></g><path d='M89 114 L111 114M55 114 L47 112M145 114 L153 112' stroke='${frame}' stroke-width='2.4' fill='none'/>`,
  }[c.glasses];
  const earrings = {
    none: '',
    studs: `<circle cx='46' cy='138' r='3' fill='#e8c36b'/><circle cx='154' cy='138' r='3' fill='#e8c36b'/>`,
    hoops: `<circle cx='45' cy='147' r='7' fill='none' stroke='#e8c36b' stroke-width='2'/><circle cx='155' cy='147' r='7' fill='none' stroke='#e8c36b' stroke-width='2'/>`,
  }[c.earrings];
  const gold = '#e8c36b';
  const chainPath = `<path d='M80 207 Q100 238 120 207' stroke='${gold}' stroke-width='1.6' fill='none'/>`;
  const necklace = {
    none: '',
    chain: chainPath,
    star: `${chainPath}<path d='M100 224 L103 231 L110 231 L104 236 L106 243 L100 239 L94 243 L96 236 L90 231 L97 231Z' fill='#e9e4f5' stroke='${gold}' stroke-width='.8'/>`,
    cross: `${chainPath}<path d='M100 224 L100 242M93 230 L107 230' stroke='#d8d8e0' stroke-width='3' stroke-linecap='round'/>`,
    pendant: `${chainPath}<path d='M100 224 L108 240 L92 240Z' fill='#d9b98a' stroke='${gold}' stroke-width='1'/>`,
  }[c.necklace];
  const hat = {
    none: '',
    cap: `<path d='M48 82 C46 36 154 36 152 82 Q100 70 48 82Z' fill='${c.outfit}'/><path d='M44 84 Q100 66 156 84 Q158 94 100 90 Q44 94 44 84Z' fill='${dark}'/>`,
    band: `<path d='M50 74 Q100 58 150 74 L150 84 Q100 68 50 84Z' fill='${c.outfit2}'/>`,
    dots: `<path d='M50 74 Q100 58 150 74 L150 86 Q100 70 50 86Z' fill='${c.outfit2}'/>${[[60, 79], [77, 74.5], [93, 72], [107, 72], [123, 74.5], [140, 79]].map(([x, y]) => `<circle cx='${x}' cy='${y}' r='2.2' fill='#ffffff'/>`).join('')}`,
  }[c.hat];

  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 260'>${defs}<rect width='200' height='260' rx='30' fill='url(#bg)'/>${back}${ears}${neck}${body}${necklace}${chinShadow}<path d='${FACES[c.face]}' fill='url(#sk)'/>${blush}${freckles}${mole}${age}${beard}${eye(72)}${eye(128)}${brows}${nose}${mouth}${glasses}${earrings}${front}${hat}${strands}</svg>`;
}

export const avatarDataUri = (cfg) => 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(avatarSvg(cfg))));

const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function randomAvatar() {
  const o = (k) => pick(OPTIONS[k])[0];
  return cleanAvatar({
    skin: pick(SKINS), face: o('face'), body: o('body'), age: o('age'), eyes: o('eyes'), eyeColor: pick(EYE_COLORS), brows: o('brows'), nose: o('nose'), mouth: o('mouth'), lip: pick(LIP_COLORS),
    blush: Math.random() < 0.5, freckles: Math.random() < 0.2, mole: Math.random() < 0.15,
    hair: o('hair'), hairColor: pick(HAIR_COLORS.slice(0, 8)), wrap: pick(CLOTH_COLORS), beard: Math.random() < 0.7 ? 'none' : o('beard'),
    glasses: Math.random() < 0.7 ? 'none' : o('glasses'), earrings: o('earrings'), hat: Math.random() < 0.8 ? 'none' : o('hat'),
    beads: Math.random() < 0.4, necklace: Math.random() < 0.6 ? 'none' : o('necklace'),
    outfitType: o('outfitType'), outfit: pick(CLOTH_COLORS), outfit2: pick(CLOTH_COLORS), bg: pick(BGS).id,
  });
}
