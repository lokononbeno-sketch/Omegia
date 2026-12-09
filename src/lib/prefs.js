// Réglages de l'appareil (stockés sur le téléphone) + suivi du temps passé + historique des liens.
const KEY = 'om-prefs';
const UKEY = 'om-usage';
const LKEY = 'om-links';
const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } };

export const getPref = (k, def) => { const p = read(KEY, {}); return p[k] === undefined ? def : p[k]; };

export function applyPrefs() {
  const size = getPref('textSize', 'normal');
  document.documentElement.style.fontSize = size === 'large' ? '112.5%' : size === 'xlarge' ? '125%' : '';
  let st = document.getElementById('om-reduce');
  if (getPref('reduceMotion', false)) {
    if (!st) {
      st = document.createElement('style');
      st.id = 'om-reduce';
      st.textContent = '*,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important}';
      document.head.appendChild(st);
    }
  } else if (st) st.remove();
}

export const setPref = (k, v) => { const p = read(KEY, {}); p[k] = v; write(KEY, p); applyPrefs(); };

const today = () => new Date().toISOString().slice(0, 10);
export const getUsage = () => read(UKEY, {});
export const getLinks = () => read(LKEY, []);
export const clearLinks = () => write(LKEY, []);

function banner() {
  if (document.getElementById('om-limit')) return;
  const d = document.createElement('div');
  d.id = 'om-limit';
  d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:90px;z-index:9999;background:#1e293b;color:#fff;border:1px solid #7c3aed;border-radius:16px;padding:14px;font:14px system-ui;box-shadow:0 8px 30px rgba(0,0,0,.5)';
  d.innerHTML = '<div style="font-weight:700;margin-bottom:4px">Limite quotidienne atteinte</div><div style="color:#cbd5e1">Tu as atteint le temps que tu t’es fixé aujourd’hui sur OMEGIA. Pense à faire une pause.</div><button style="margin-top:10px;padding:8px 16px;border-radius:10px;background:#7c3aed;color:#fff;font-weight:700">OK</button>';
  d.querySelector('button').onclick = () => d.remove();
  document.body.appendChild(d);
}

export function startTracking() {
  if (window.__omTrack) return;
  window.__omTrack = true;
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    const u = read(UKEY, {});
    const d = today();
    u[d] = (u[d] || 0) + 5;
    Object.keys(u).sort().slice(0, -14).forEach((k) => delete u[k]);
    write(UKEY, u);
    const lim = getPref('dailyLimit', 0);
    if (lim && u[d] >= lim * 60 && getPref('limitWarned', '') !== d) { setPref('limitWarned', d); banner(); }
  }, 5000);
  document.addEventListener('click', (e) => {
    const a = e.target && e.target.closest && e.target.closest('a[href^="http"]');
    if (!a) return;
    const l = read(LKEY, []);
    l.unshift({ url: a.href, t: Date.now() });
    write(LKEY, l.slice(0, 50));
  }, true);
}

applyPrefs();
startTracking();
