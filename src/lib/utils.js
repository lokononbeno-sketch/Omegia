import supabase from './supabase';
import { getPref } from './prefs';

export const fullName = (p) => {
  if (!p) return 'Membre OMEGIA';
  const n = [p.first_name, p.last_name].filter(Boolean).join(' ').trim();
  return n || p.username || 'Membre OMEGIA';
};

const COLORS = ['#7c3aed', '#6366f1', '#0ea5e9', '#14b8a6', '#d946ef', '#f59e0b'];

// Avatar : la photo du membre, sinon un rond coloré avec ses initiales (aucune image externe).
export function avatarUrl(p) {
  if (p && p.avatar_url) return p.avatar_url;
  const name = fullName(p);
  const ini = name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'Ω';
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const bg = COLORS[h % COLORS.length];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><rect width='96' height='96' fill='${bg}'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='40' font-weight='700' fill='white'>${ini}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

export function timeAgo(iso) {
  if (!iso) return '';
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'À l’instant';
  const m = Math.floor(s / 60);
  if (m < 60) return `Il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Il y a ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `Il y a ${d} j`;
  return new Date(iso).toLocaleDateString('fr-FR');
}

// Envoie un fichier dans le bucket public « omegia-media » (dossier = id du membre, exigé par les règles de sécurité).
export async function uploadMedia(file, folder, userId) {
  let uploadFile = file;
  if (file && file.type && file.type.startsWith('image/') && (getPref('compressImages', true) || getPref('dataSaver', false))) {
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', getPref('dataSaver', false) ? 0.68 : 0.8));
      bitmap.close();
      if (blob && blob.size < file.size) uploadFile = new File([blob], (file.name || 'image').replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
    } catch (e) { /* certains formats mobiles ne sont pas décodables par le navigateur */ }
  }
  const ext = ((uploadFile.name || '').split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'bin';
  const path = `${userId}/${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('omegia-media').upload(path, uploadFile, { contentType: uploadFile.type || undefined, upsert: false });
  if (error) throw error;
  return supabase.storage.from('omegia-media').getPublicUrl(path).data.publicUrl;
}

export const mediaKind = (file) => {
  const t = file.type || '';
  if (t.startsWith('image/')) return 'image';
  if (t.startsWith('video/')) return 'video';
  if (t.startsWith('audio/')) return 'audio';
  return 'file';
};
