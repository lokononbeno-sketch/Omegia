// Catégories de médias OMEGIA (choix d'intérêts + filtre des Réels).
export const CATEGORIES = [
  ['sport', '⚽ Sport'],
  ['agriculture', '🌾 Agriculture'],
  ['economie', '📈 Économie'],
  ['business', '💼 Business'],
  ['astuces', '💡 Astuces'],
  ['tech', '💻 Technologie'],
  ['danse', '💃 Danse'],
  ['cinema', '🎬 Bandes annonces'],
  ['evenements', '🎉 Événements'],
  ['pub', '📣 Pubs et ventes'],
  ['benin_actu', '🇧🇯 Bénin : actualité'],
  ['benin_progres', '🚀 Bénin : progrès'],
  ['benin_tourisme', '🏝️ Bénin : tourisme'],
  ['alerte', '🚨 Accidents et disparitions'],
];

export const categoryLabel = (k) => (CATEGORIES.find((c) => c[0] === k) || [k, k])[1];
