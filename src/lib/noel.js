// Thème « OMEGIA Christmas Edition 2026 » : style cosmique, intensité équilibrée.
// Automatique du 10 décembre 2026 au 2 janvier 2027 ; désactivable dans les paramètres.
const KEY = 'omegia-noel';
const START = new Date(2026, 11, 10);
const END = new Date(2027, 0, 3);

const read = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};

export function noelActive() {
  const now = new Date();
  const choice = read();
  if (choice === 'off' || now >= END) return false;
  return choice === 'on' || now >= START;
}

const CSS = `
#noel-decor{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:60}
#noel-decor span{position:absolute;top:-5vh;color:#fff;opacity:.55;animation:noel-fall linear infinite}
#noel-decor span.star{color:#C9A227}
@keyframes noel-fall{to{transform:translate3d(4vw,110vh,0) rotate(360deg)}}
html.noel nav{border-color:#C9A227!important;box-shadow:0 0 14px rgba(117,68,184,.45)}
html.noel img.rounded-full{box-shadow:0 0 0 2px #C9A227,0 0 8px 2px #7544B8}
html.noel .lucide-bell,html.noel .animate-spin{color:#C9A227!important}
#noel-gift{position:fixed;right:12px;bottom:150px;z-index:55;width:44px;height:44px;border-radius:999px;border:2px solid #C9A227;background:#7544B8;font-size:22px}
#noel-cards{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.7);display:flex;align-items:flex-end}
#noel-cards>div{width:100%;max-height:75vh;overflow:auto;background:#0b0f24;color:#fff;border-radius:20px 20px 0 0;padding:16px}
#noel-cards button{display:block;width:100%;text-align:left;margin-top:10px;padding:12px;border-radius:14px;border:1px solid #C9A227;background:#1b1240;color:#fff}
@media (prefers-reduced-motion:reduce){#noel-decor{display:none}}
`;

const CARDS = [
  '🎄 Joyeux Noël ! Que ta fête soit remplie de joie et de paix.',
  '✨ Je pense à toi en ce Noël. Plein de bonheur à toi et aux tiens !',
  '🎁 Un petit cadeau de mots : merci d’être là. Joyeux Noël !',
  '🌟 Joyeuses fêtes et très belle année 2027 !',
];

function openCards() {
  const overlay = document.createElement('div');
  overlay.id = 'noel-cards';
  const sheet = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = '🎁 Cadeaux de Noël : touche une carte pour la copier';
  sheet.appendChild(title);
  for (const text of CARDS) {
    const card = document.createElement('button');
    card.type = 'button';
    card.textContent = text;
    card.onclick = async () => {
      try {
        await navigator.clipboard.writeText(text);
        title.textContent = 'Carte copiée ✅ Colle-la dans une discussion.';
      } catch {
        title.textContent = 'Copie impossible : appuie longuement sur le texte.';
        card.style.userSelect = 'text';
      }
    };
    sheet.appendChild(card);
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Fermer';
  close.onclick = () => overlay.remove();
  sheet.appendChild(close);
  overlay.appendChild(sheet);
  document.body.appendChild(overlay);
}

function apply() {
  const on = noelActive();
  document.documentElement.classList.toggle('noel', on);
  document.getElementById('noel-decor')?.remove();
  document.getElementById('noel-style')?.remove();
  document.getElementById('noel-gift')?.remove();
  document.getElementById('noel-cards')?.remove();
  if (!on) return;

  const gift = document.createElement('button');
  gift.id = 'noel-gift';
  gift.type = 'button';
  gift.textContent = '🎁';
  gift.setAttribute('aria-label', 'Cadeaux de Noël');
  gift.onclick = openCards;
  document.body.appendChild(gift);

  const style = document.createElement('style');
  style.id = 'noel-style';
  style.textContent = CSS;
  document.head.appendChild(style);

  const box = document.createElement('div');
  box.id = 'noel-decor';
  box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 18; i++) {
    const flake = document.createElement('span');
    const star = i % 6 === 0;
    flake.textContent = star ? '✦' : '❄';
    if (star) flake.className = 'star';
    flake.style.left = `${(i * 53) % 100}%`;
    flake.style.fontSize = `${8 + (i % 4) * 3}px`;
    flake.style.animationDuration = `${9 + (i % 7) * 2}s`;
    flake.style.animationDelay = `-${(i * 1.7) % 12}s`;
    box.appendChild(flake);
  }
  document.body.appendChild(box);
}

export function setNoel(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* stockage indisponible */ }
  apply();
}

apply();
