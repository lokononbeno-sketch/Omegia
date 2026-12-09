// Thème de la messagerie : police, taille, fond d'écran et couleurs des bulles.
// Enregistré sur l'appareil (localStorage) ; aucune donnée n'est envoyée au serveur.
const KEY = 'om-chat-theme';

export const FONTS = [
  { id: 'system', label: 'Système', css: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
  { id: 'serif', label: 'Classique', css: "Georgia, 'Noto Serif', 'Times New Roman', serif" },
  { id: 'mono', label: 'Machine', css: "ui-monospace, 'Droid Sans Mono', 'Courier New', monospace" },
  { id: 'casual', label: 'Décontractée', css: "casual, 'Comic Sans MS', 'Segoe Print', sans-serif" },
  { id: 'cursive', label: 'Manuscrite', css: "cursive, 'Brush Script MT', serif" },
  { id: 'condensed', label: 'Étroite', css: "'sans-serif-condensed', 'Arial Narrow', sans-serif" },
];

export const SIZES = [
  { id: 'small', label: 'Petite', px: 13 },
  { id: 'normal', label: 'Normale', px: 15 },
  { id: 'large', label: 'Grande', px: 17 },
  { id: 'xl', label: 'Très grande', px: 19 },
];

const dots = (base) => ({ backgroundColor: base, backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1.2px, transparent 1.2px)', backgroundSize: '18px 18px' });

export const WALLS = [
  { id: 'night', label: 'Nuit', style: { background: '#0b141a' } },
  { id: 'violet', label: 'Violet', style: { background: 'linear-gradient(160deg, #1b1038, #0b0817)' } },
  { id: 'ocean', label: 'Océan', style: { background: 'linear-gradient(160deg, #06283d, #0b0f1f)' } },
  { id: 'forest', label: 'Forêt', style: { background: 'linear-gradient(160deg, #0f2a22, #07130f)' } },
  { id: 'sunset', label: 'Coucher de soleil', style: { background: 'linear-gradient(160deg, #4a1d4f, #1c0f2e 60%, #2b0f14)' } },
  { id: 'gold', label: 'Or', style: { background: 'linear-gradient(160deg, #2a2111, #0e0b05)' } },
  { id: 'dots', label: 'Points', style: dots('#0b141a') },
  { id: 'dotsViolet', label: 'Points violets', style: dots('#150f2b') },
  { id: 'floral', label: 'Jardin floral', style: { backgroundColor: '#38243b', backgroundImage: 'radial-gradient(circle at 20% 25%, #f9a8d4 0 5%, transparent 6%), radial-gradient(circle at 75% 70%, #86efac 0 7%, transparent 8%), linear-gradient(135deg,#38243b,#172b35)' } },
  { id: 'petal', label: 'Pétales pastel', style: { backgroundColor: '#f4dce7', backgroundImage: 'radial-gradient(ellipse at 20% 20%,#fff7ed 0 12%,transparent 13%), radial-gradient(ellipse at 80% 75%,#fbcfe8 0 15%,transparent 16%)' } },
  { id: 'aurora', label: 'Aurore', style: { background: 'linear-gradient(145deg,#052e2b,#164e63 45%,#4c1d95)' } },
  { id: 'desert', label: 'Désert', style: { background: 'linear-gradient(160deg,#f4a261,#9c6644 55%,#432818)' } },
  { id: 'lavender', label: 'Lavande', style: { background: 'linear-gradient(135deg,#ddd6fe,#a78bfa 55%,#4c1d95)' } },
  { id: 'oceanLight', label: 'Lagune', style: { background: 'linear-gradient(145deg,#cffafe,#0e7490)' } },
  { id: 'midnight', label: 'Minuit étoilé', style: { backgroundColor: '#080b24', backgroundImage: 'radial-gradient(#fff 0.7px,transparent 1px), radial-gradient(#a78bfa 0.8px,transparent 1px)', backgroundSize: '31px 31px,53px 53px', backgroundPosition: '0 0,15px 20px' } },
  { id: 'citrus', label: 'Agrumes', style: { background: 'linear-gradient(145deg,#365314,#a3e635 55%,#fef08a)' } },
  { id: 'rose', label: 'Rose poudré', style: { background: 'linear-gradient(145deg,#4a1942,#be789f,#f5d0e5)' } },
  { id: 'geometry', label: 'Géométrique', style: { backgroundColor: '#172554', backgroundImage: 'linear-gradient(45deg,#334155 25%,transparent 25%,transparent 75%,#334155 75%),linear-gradient(45deg,#334155 25%,transparent 25%,transparent 75%,#334155 75%)', backgroundSize: '34px 34px', backgroundPosition: '0 0,17px 17px' } },
  { id: 'light', label: 'Clair', style: { background: '#ece5dd' } },
];

export const BUBBLES = [
  { id: 'classic', label: 'Classique', mine: '#144d37', other: '#202c33' },
  { id: 'violet', label: 'Violet', mine: '#6d3fd6', other: '#241b3f' },
  { id: 'ocean', label: 'Océan', mine: '#0b5c8a', other: '#1a2a3a' },
  { id: 'rose', label: 'Rose', mine: '#a8326f', other: '#2b1a2a' },
  { id: 'gold', label: 'Or', mine: '#8a6a12', other: '#2a2412' },
  { id: 'light', label: 'Clair', mine: '#d9fdd3', other: '#ffffff' },
];

export const DEFAULT_THEME = {
  font: 'system',
  size: 'normal',
  wall: 'night',
  wallColor: '#0b141a',
  image: '',
  dim: 25,
  mine: '#144d37',
  other: '#202c33',
};

const HEX = /^#[0-9a-f]{6}$/i;
const IMG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

// Ne garde que des valeurs connues : un réglage abîmé ne peut pas casser l'affichage.
export function cleanTheme(raw) {
  const t = { ...DEFAULT_THEME, ...(raw && typeof raw === 'object' ? raw : {}) };
  if (!FONTS.some((f) => f.id === t.font)) t.font = DEFAULT_THEME.font;
  if (!SIZES.some((s) => s.id === t.size)) t.size = DEFAULT_THEME.size;
  if (t.wall !== 'custom' && t.wall !== 'color' && !WALLS.some((w) => w.id === t.wall)) t.wall = DEFAULT_THEME.wall;
  if (!HEX.test(t.wallColor)) t.wallColor = DEFAULT_THEME.wallColor;
  if (!HEX.test(t.mine)) t.mine = DEFAULT_THEME.mine;
  if (!HEX.test(t.other)) t.other = DEFAULT_THEME.other;
  if (t.wall === 'custom' && !(typeof t.image === 'string' && IMG.test(t.image))) {
    t.wall = DEFAULT_THEME.wall;
    t.image = '';
  }
  t.dim = Math.min(70, Math.max(0, Number(t.dim) || 0));
  return t;
}

export function loadTheme() {
  try {
    return cleanTheme(JSON.parse(localStorage.getItem(KEY) || 'null'));
  } catch (e) {
    return { ...DEFAULT_THEME };
  }
}

// Renvoie false si le stockage de l'appareil est plein ou indisponible.
export function saveTheme(t) {
  try {
    localStorage.setItem(KEY, JSON.stringify(t));
    return true;
  } catch (e) {
    return false;
  }
}

const channel = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};
const luminance = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
};
// Texte blanc ou foncé, selon la couleur du fond, pour rester lisible.
export const textOn = (hex) => (luminance(hex) > 0.179 ? '#111b21' : '#ffffff');

export const chatFont = (t) => (FONTS.find((f) => f.id === t.font) || FONTS[0]).css;
export const chatFontSize = (t) => (SIZES.find((s) => s.id === t.size) || SIZES[1]).px;

export function bubbleStyle(t, mine) {
  const bg = mine ? t.mine : t.other;
  return { background: bg, color: textOn(bg), fontSize: chatFontSize(t) };
}

export function wallpaperStyle(t) {
  if (t.wall === 'custom' && t.image) {
    const d = (t.dim || 0) / 100;
    return {
      backgroundColor: '#0b0817',
      backgroundImage: `linear-gradient(rgba(0,0,0,${d}), rgba(0,0,0,${d})), url("${t.image}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }
  if (t.wall === 'color') return { background: t.wallColor };
  return (WALLS.find((w) => w.id === t.wall) || WALLS[0]).style;
}

// Réduit la photo choisie (1080 px max, JPEG) pour qu'elle tienne dans la mémoire de l'appareil.
export function fileToWallpaper(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) {
      reject(new Error('Choisis une image JPG, PNG ou WebP.'));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, 1080 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * k));
      c.height = Math.max(1, Math.round(img.height * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      let q = 0.72;
      let out = c.toDataURL('image/jpeg', q);
      while (out.length > 900000 && q > 0.3) {
        q -= 0.1;
        out = c.toDataURL('image/jpeg', q);
      }
      resolve(out);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image illisible.'));
    };
    img.src = url;
  });
}
