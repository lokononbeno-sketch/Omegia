// Filtres vidéo des Reels : appliqués en direct dans la caméra, à l'aperçu et à la lecture.
export const FILTERS = {
  eclat: 'brightness(1.08) contrast(1.06) saturate(1.15)',
  doux: 'brightness(1.1) contrast(0.92) saturate(1.08)',
  cinema: 'contrast(1.2) saturate(0.85) brightness(0.95) sepia(0.15) hue-rotate(-8deg)',
  dore: 'sepia(0.35) saturate(1.6) contrast(1.05) brightness(1.05)',
  vif: 'saturate(1.9) contrast(1.15)',
  chaud: 'sepia(0.5) saturate(1.5) hue-rotate(-10deg)',
  froid: 'saturate(1.2) hue-rotate(170deg) brightness(1.05)',
  nuit: 'contrast(1.15) brightness(0.92) saturate(1.2) hue-rotate(190deg)',
  retro: 'sepia(0.9) contrast(0.9) brightness(1.05)',
  noir: 'grayscale(1) contrast(1.1)',
};

export const FILTER_LABELS = [
  ['', 'Original'],
  ['eclat', 'Éclat'],
  ['doux', 'Doux'],
  ['cinema', 'Cinéma'],
  ['dore', 'Doré'],
  ['vif', 'Vif'],
  ['chaud', 'Chaud'],
  ['froid', 'Froid'],
  ['nuit', 'Nuit'],
  ['retro', 'Rétro'],
  ['noir', 'Noir et blanc'],
];
