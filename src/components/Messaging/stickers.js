// Stickers OMEGIA (dessinés par l'appli, aucun visuel protégé) et emojis du sélecteur.
export const STICKERS = [
  { id: 'salut', e: '👋', t: 'Salut !', a: '#7c3aed', b: '#6366f1' },
  { id: 'merci', e: '🙏', t: 'Merci', a: '#0ea5e9', b: '#6366f1' },
  { id: 'bravo', e: '👏', t: 'Bravo', a: '#f59e0b', b: '#ef4444' },
  { id: 'lol', e: '😂', t: 'LOL', a: '#14b8a6', b: '#0ea5e9' },
  { id: 'love', e: '😍', t: 'Love', a: '#ec4899', b: '#8b5cf6' },
  { id: 'ok', e: '👌', t: 'OK', a: '#22c55e', b: '#14b8a6' },
  { id: 'triste', e: '😢', t: 'Triste', a: '#64748b', b: '#6366f1' },
  { id: 'colere', e: '😡', t: 'Grrr', a: '#ef4444', b: '#f97316' },
  { id: 'dodo', e: '😴', t: 'Bonne nuit', a: '#312e81', b: '#7c3aed' },
  { id: 'miam', e: '😋', t: 'Miam', a: '#f97316', b: '#facc15' },
  { id: 'fete', e: '🥳', t: 'On fête !', a: '#d946ef', b: '#f59e0b' },
  { id: 'cool', e: '😎', t: 'Cool', a: '#06b6d4', b: '#3b82f6' },
  { id: 'wow', e: '😮', t: 'Wow', a: '#a855f7', b: '#ec4899' },
  { id: 'coeur', e: '❤️', t: 'Je t’aime', a: '#e11d48', b: '#f472b6' },
  { id: 'feu', e: '🔥', t: 'Trop fort', a: '#f97316', b: '#dc2626' },
  { id: 'pouce', e: '👍', t: 'Super', a: '#2563eb', b: '#22d3ee' },
  { id: 'bisou', e: '😘', t: 'Bisou', a: '#f43f5e', b: '#fb7185' },
  { id: 'idee', e: '💡', t: 'Idée !', a: '#eab308', b: '#f59e0b' },
  { id: 'cafe', e: '☕', t: 'Café ?', a: '#78350f', b: '#b45309' },
  { id: 'soleil', e: '☀️', t: 'Bonjour', a: '#f59e0b', b: '#fde047' },
  { id: 'pleur', e: '😭', t: 'Noooon', a: '#0ea5e9', b: '#6366f1' },
  { id: 'penseur', e: '🤔', t: 'Hmm…', a: '#475569', b: '#64748b' },
  { id: 'rire', e: '🤣', t: 'Mort de rire', a: '#10b981', b: '#84cc16' },
  { id: 'monde', e: '🌍', t: 'Afrique', a: '#16a34a', b: '#ca8a04' },
];

export const stickerById = (id) => STICKERS.find((s) => s.id === id);

export const stickerSrc = (s) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${s.a}'/><stop offset='1' stop-color='${s.b}'/></linearGradient></defs><rect x='6' y='6' width='148' height='148' rx='34' fill='url(#g)'/><text x='80' y='90' font-size='70' text-anchor='middle'>${s.e}</text><text x='80' y='136' font-size='18' font-weight='700' text-anchor='middle' fill='white' font-family='sans-serif'>${s.t}</text></svg>`
  );

const split = (s) => Array.from(s);

export const EMOJI_GROUPS = [
  { name: 'Visages', list: split('😀😃😄😁😆😅🤣😂🙂😉😊😇🥰😍🤩😘😗😚😋😛😜🤪😎🤓🥳😏😒😞😔😟😕🙁😣😖😫😩🥺😢😭😤😠😡🤬🤯😳🥵🥶😱😨😰😥😓🤗🤔🤭🤫😶😐😑😬🙄😯😮😲🥱😴🤤😪😵🤐🥴🤢🤮🤧😷') },
  { name: 'Gestes', list: ['👍', '👎', '👏', '🙌', '👌', '🤞', '🤝', '💪', '👋', '🤙', '🙏', '👀', '✌️', '🤟', '🤘', '👊', '✊', '🫶', '🤲', '☝️'] },
  { name: 'Animaux et nature', list: split('🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐦🐤🦆🦅🦉🦇🐺🐗🐴🦄🐝🪱🦋🐌🐞🐜🪰🪲🪳🦟🦗🕷️🦂🐢🐍🦎🦖🦕🐙🦑🦐🦞🦀🐡🐠🐟🐬🐳🦈🐊🐅🐆🦓🦍🦧🐘🦛🦏🐪🐫🦒🦘🦬🐃🐂🐄🐎🐖🐏🐑🦙🐐🦌🐕🐩🦮🐈🐓🦃🦚🦜🦢🦩🕊️🐇🦝🦨🦡🦦🦥🐁🐀🐿️🦔🌵🎄🌲🌳🌴🪵🌱🌿☘️🍀🎍🪴🎋🍃🍂🍁🍄🌾💐🌷🌹🥀🪻🌺🌸🌼🌻') },
  { name: 'Objets et accessoires', list: split('⌚📱📲💻⌨️🖥️🖨️🖱️🕹️💽💾💿📀📷📸📹🎥📞☎️📟📠📺📻🎙️🎚️🎛️🧭⏱️⏰⌛🔋🪫🔌💡🔦🕯️🪔🧯🛢️💸💵💴💶💷💰💳🪙💎⚖️🪜🧰🔧🔨⚒️🛠️⛏️🪚🔩⚙️🪤🧱🪨🪵🛏️🛋️🚪🪞🪟🛒🎁🎈🎏🎀🪄🧸🪅🪩🪆🧩🎮🃏🀄🎴🎲♟️🎯🎳🎪🎨🖼️🧵🪡🧶🪢') },
  { name: 'Symboles et couleurs', list: split('❤️🧡💛💚💙💜🖤🤍🤎🩷🩵🩶💔❣️💕💞💓💗💖💘💝💟☮️✝️☪️🕉️☸️✡️🔯🕎☯️☦️🛐⛎♈♉♊♋♌♍♎♏♐♑♒♓🆔⚛️🉑☢️☣️📴📳🈶🈚🈸🈺🈷️✴️🆚💮🉐㊙️㊗️🈴🈵🈹🈲🅰️🅱️🆎🆑🅾️🆘❌⭕🛑⛔📛🚫💯💢♨️🚷🚯🚳🚱🔞📵🚭❗❕❓❔‼️⁉️🔅🔆〽️⚠️🚸🔱⚜️🔰♻️🔲🔳⚪⚫🟥🟧🟨🟩🟦🟪🟫⬛⬜◼️◻️🔺🔻🔸🔹🔶🔷') },
  { name: 'Drapeaux', list: ['🇧🇯','🇳🇬','🇬🇭','🇹🇬','🇧🇫','🇳🇪','🇨🇮','🇸🇳','🇲🇱','🇹🇩','🇨🇲','🇬🇦','🇨🇩','🇨🇬','🇲🇦','🇩🇿','🇹🇳','🇪🇬','🇿🇦','🇫🇷','🇬🇧','🇺🇸','🇨🇦','🇧🇷','🇦🇷','🇪🇸','🇵🇹','🇩🇪','🇮🇹','🇷🇺','🇺🇦','🇯🇵','🇨🇳','🇰🇷','🇮🇳','🇸🇦','🇦🇪','🇹🇷','🇦🇺','🇳🇿','🇲🇽','🇨🇺','🇯🇲','🇸🇪','🇳🇴','🇫🇮','🇨🇭','🇳🇱','🇧🇪','🇮🇪','🇵🇱','🇬🇷','🇮🇱','🇵🇸','🇺🇳'] },
  { name: 'Cœurs et fête', list: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💔', '💕', '💖', '💯', '🔥', '✨', '🎉', '🎂', '🎁', '🎶', '⭐', '🌹', '☀️', '🌙', '⚽', '🍕', '☕', '🍻'] },
];
