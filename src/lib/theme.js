// Thème de l'application : 'dark' (défaut), 'light' ou 'auto' (suit le téléphone).
const KEY = 'om-theme';

export function getTheme() {
  try { return localStorage.getItem(KEY) || 'dark'; } catch (e) { return 'dark'; }
}

export function applyTheme(t = getTheme()) {
  const light = t === 'light' || (t === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
  document.documentElement.classList.toggle('om-light', !!light);
}

export function setTheme(t) {
  try { localStorage.setItem(KEY, t); } catch (e) { /* stockage indisponible */ }
  applyTheme(t);
}

applyTheme();
