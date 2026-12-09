import { getPref } from './prefs';
import { DICT } from './omegia-i18n-data';
import { BENIN } from './omegia-i18n-benin';

export const LANGUAGES = [
  { code: 'fr', label: 'Français', native: 'Français' },
  { code: 'en', label: 'Anglais', native: 'English' },
  { code: 'es', label: 'Espagnol', native: 'Español' },
  { code: 'ja', label: 'Japonais', native: '日本語' },
  { code: 'zh', label: 'Chinois', native: '中文' },
  { code: 'de', label: 'Allemand', native: 'Deutsch' },
  { code: 'ru', label: 'Russe', native: 'Русский' },
  { code: 'ar', label: 'Arabe', native: 'العربية' },
  { code: 'fon', label: 'Fon', native: 'Fɔ̀ngbè' },
  { code: 'gu', label: 'Goun', native: 'Gungbe' },
  { code: 'mina', label: 'Mina', native: 'Mina' },
  { code: 'ddi', label: 'Dendi', native: 'Dendi' },
];

export const MESSAGES = { ...DICT, ...BENIN };

let lang = 'fr';
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE', 'NOSCRIPT']);
const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];

// Texte traduit, ou le texte français d'origine si aucune traduction n'existe.
export function t(text) {
  if (lang === 'fr' || typeof text !== 'string') return text;
  const d = MESSAGES[lang];
  return (d && d[norm(text)]) || text;
}

const nodes = new WeakMap(); // nœud texte -> { orig, out }
const attrs = new WeakMap(); // élément -> { attr: { orig, out } }

function skipped(el, attrOnly) {
  for (let e = el; e; e = e.parentElement) {
    if ((!attrOnly && SKIP.has(e.tagName)) || (e.isContentEditable && e.tagName !== 'BODY') || (e.hasAttribute && e.hasAttribute('data-no-i18n'))) return true;
  }
  return false;
}

function doText(node) {
  const el = node.parentElement;
  if (!el || skipped(el)) return;
  const cur = node.nodeValue;
  let rec = nodes.get(node);
  if (rec && rec.out !== rec.orig && cur === rec.out) return; // c'est notre propre traduction
  if (!rec) rec = { orig: cur, out: cur };
  else rec.orig = cur; // React a remis un texte français
  const key = norm(cur);
  const tr = lang === 'fr' || !key ? null : (MESSAGES[lang] || {})[key];
  if (tr) {
    const lead = cur.match(/^\s*/)[0];
    const trail = cur.match(/\s*$/)[0];
    rec.out = lead + tr + trail;
    nodes.set(node, rec);
    node.nodeValue = rec.out;
  } else {
    rec.out = cur;
    nodes.set(node, rec);
  }
}

function doAttrs(el) {
  if (skipped(el, true)) return;
  let rec = attrs.get(el);
  ATTRS.forEach((a) => {
    const cur = el.getAttribute(a);
    if (cur == null) return;
    rec = rec || {};
    const r = rec[a];
    if (r && r.out !== r.orig && cur === r.out) return;
    const key = norm(cur);
    const tr = lang === 'fr' ? null : (MESSAGES[lang] || {})[key];
    rec[a] = { orig: cur, out: tr || cur };
    if (tr) el.setAttribute(a, tr);
  });
  if (rec) attrs.set(el, rec);
}

function walk(root) {
  if (!root) return;
  if (root.nodeType === 3) { doText(root); return; }
  if (root.nodeType !== 1) return;
  doAttrs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let n = w.nextNode();
  while (n) {
    if (n.nodeType === 3) doText(n); else doAttrs(n);
    n = w.nextNode();
  }
}

// Remet les textes français d'origine (changement de langue vers le français).
function restore(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let n = w.nextNode();
  while (n) {
    if (n.nodeType === 3) {
      const r = nodes.get(n);
      if (r && r.out !== r.orig && n.nodeValue === r.out) n.nodeValue = r.orig;
      nodes.delete(n);
    } else {
      const r = attrs.get(n);
      if (r) Object.keys(r).forEach((a) => { if (r[a].out !== r[a].orig && n.getAttribute(a) === r[a].out) n.setAttribute(a, r[a].orig); });
      attrs.delete(n);
    }
    n = w.nextNode();
  }
}

let started = false;
let queued = false;
const pending = new Set();
function flush() {
  queued = false;
  const list = [...pending];
  pending.clear();
  list.forEach((n) => { if (n.isConnected) walk(n); });
}
function schedule(n) {
  pending.add(n);
  if (!queued) { queued = true; requestAnimationFrame(flush); }
}

export function setLanguage(code) {
  const next = LANGUAGES.some((l) => l.code === code) ? code : 'fr';
  const prev = lang;
  lang = next;
  document.documentElement.lang = next;
  document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
  if (!document.body) return;
  if (prev !== 'fr') restore(document.body);
  if (next !== 'fr') walk(document.body);
}

export function initI18n() {
  if (started || typeof document === 'undefined') return;
  started = true;
  const boot = () => {
    setLanguage(getPref('language', 'fr'));
    new MutationObserver((muts) => {
      if (lang === 'fr') return;
      muts.forEach((m) => {
        if (m.type === 'childList') m.addedNodes.forEach((n) => schedule(n));
        else if (m.type === 'characterData') schedule(m.target);
        else if (m.type === 'attributes') schedule(m.target);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  window.addEventListener('omegia:language', (e) => setLanguage(e.detail));
}
