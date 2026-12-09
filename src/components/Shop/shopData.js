// African Shop : boutiques, produits et textes (aucune photo : les produits sont représentés par des icônes).
// Pour ajouter une boutique ou un produit, copie un bloc existant dans BOUTIQUES ou PRODUITS.
// whatsapp: '' = utiliser le numéro d'African Shop (pour tester). Pour une vraie boutique : '2290100000000'.
// exemple: true affiche l'étiquette « Exemple » : retire-la quand la boutique est réelle.
export const SHOP = {
  nom: 'African Shop',
  slogan: `Le commerce africain, à portée de main.`,
  whatsapp: '2290149293939',
  offre: `Inscription gratuite, sans abonnement : une commission fixe (500, 1 000 ou 2 500 FCFA selon le palier) s'applique uniquement sur chaque vente réalisée. Le barème exact t'est confirmé sur WhatsApp avant toute publication.`,
};

export const COMMISSIONS = [
  { id: 'essentiel', nom: 'Palier Essentiel', plage: `Ventes jusqu'à 10 000 FCFA`, frais: 500, accent: '#1B6B4A' },
  { id: 'standard', nom: 'Palier Standard', plage: 'Ventes de 10 001 à 30 000 FCFA', frais: 1000, accent: '#D9911A' },
  { id: 'prestige', nom: 'Palier Prestige', plage: 'Ventes au-delà de 30 000 FCFA', frais: 2500, accent: '#C84B24' },
];

export const CATEGORIES = [
  { id: 'mode', nom: 'Mode', sous: 'Wax, boubous & cuir', accent: '#C84B24', tint: '#FCECE4' },
  { id: 'beaute', nom: 'Beauté', sous: 'Karité & soins purs', accent: '#B87A14', tint: '#FBF1DC' },
  { id: 'alimentation', nom: 'Alimentation', sous: 'Épices, bissap & terroir', accent: '#1B6B4A', tint: '#E5F3EC' },
  { id: 'electronique', nom: 'Électronique', sous: 'Audio & accessoires', accent: '#1A2744', tint: '#E7ECF5' },
  { id: 'maison', nom: 'Maison', sous: 'Nattes & décoration', accent: '#9C4A22', tint: '#F7EAE2' },
  { id: 'artisanat', nom: 'Artisanat', sous: 'Raphia, laiton & art', accent: '#7B3420', tint: '#F5E7E2' },
];

export const BOUTIQUES = [
  {
    id: 'exemple-mode', nom: 'Atelier Wax & Élégance', exemple: true, ville: 'Cotonou', quartier: 'Cadjèhoun', categories: ['mode'], couleur: '#C84B24',
    description: `Pagnes wax, boubous brodés et sandales en cuir pour toute la famille.`,
    horaires: 'Lundi au samedi · 9h – 19h',
    livraison: 'Livraison à Cotonou ou retrait à l’atelier, à convenir avec le commerçant.',
    whatsapp: '',
  },
  {
    id: 'exemple-marche', nom: 'Saveurs & Grenier du Terroir', exemple: true, ville: 'Porto-Novo', quartier: 'Centre-ville', categories: ['alimentation', 'maison'], couleur: '#1B6B4A',
    description: `Riz local, épices séchées au soleil, bissap frais et nattes tressées pour la maison.`,
    horaires: 'Tous les jours · 8h – 18h30',
    livraison: 'Retrait sur place ou livraison à convenir.',
    whatsapp: '',
  },
  {
    id: 'exemple-beaute', nom: 'Trésors de Karité & Raphia', exemple: true, ville: 'Abomey-Calavi', quartier: 'Godomey', categories: ['beaute', 'artisanat'], couleur: '#D9911A',
    description: `Beurre de karité, savon noir artisanal, bijoux en laiton et vannerie tressée à la main.`,
    horaires: 'Lundi au samedi · 9h30 – 18h30',
    livraison: 'Livraison à Calavi et Cotonou, à convenir avec le commerçant.',
    whatsapp: '',
  },
  {
    id: 'cotonou-connect', nom: 'Cotonou Connect Studio', exemple: true, ville: 'Cotonou', quartier: 'Haie Vive', categories: ['electronique'], couleur: '#1A2744',
    description: `Accessoires audio sans fil, chargeurs et équipements mobiles à tester avant de payer.`,
    horaires: 'Lundi au samedi · 9h – 20h',
    livraison: 'Remise en main propre à Cotonou, paiement à la remise.',
    whatsapp: '',
  },
];

// dispo: false affiche « Indisponible » et bloque la commande. badge : petite étiquette facultative.
export const PRODUITS = [
  { id: 'ex-wax', boutique: 'exemple-mode', categorie: 'mode', nom: 'Pagne wax 6 yards', prix: 9500, dispo: true, stock: 18, origine: 'Cotonou · 100 % coton', badge: 'Coup de cœur', description: 'Pagne en coton wax aux motifs géométriques chaleureux, 6 yards. Couleurs éclatantes, idéal pour robes, chemises et tenues de cérémonie.' },
  { id: 'ex-boubou', boutique: 'exemple-mode', categorie: 'mode', nom: 'Ensemble boubou homme', prix: 18000, dispo: true, stock: 9, origine: 'Cadjèhoun · broderie dorée', badge: 'Artisanal', description: 'Ensemble deux pièces en coton indigo avec broderie géométrique à l’encolure. Coupe ample et respirante, du M au XXL.' },
  { id: 'ex-sandales', boutique: 'exemple-mode', categorie: 'mode', nom: 'Sandales en cuir cousues main', prix: 6500, dispo: true, stock: 14, origine: 'Cuir tanné · 36 au 45', description: 'Sandales en cuir cognac cousues à la main. Semelle souple et résistante pour tous les jours, du 36 au 45.' },
  { id: 'ex-karite', boutique: 'exemple-beaute', categorie: 'beaute', nom: 'Beurre de karité pur 250 g', prix: 3500, dispo: true, stock: 30, origine: 'Natitingou · non raffiné', badge: '100 % naturel', description: 'Beurre de karité pur et non raffiné. Nourrit la peau et redonne vie aux cheveux secs.' },
  { id: 'ex-savon', boutique: 'exemple-beaute', categorie: 'beaute', nom: 'Savon noir artisanal 150 g', prix: 1200, dispo: true, stock: 42, origine: 'Abomey-Calavi · doux', description: 'Savon noir traditionnel aux huiles végétales locales, pain de 150 g. Nettoie en douceur et laisse la peau lumineuse.' },
  { id: 'ex-bissap', boutique: 'exemple-marche', categorie: 'alimentation', nom: 'Jus de bissap frais 1 L', prix: 1000, dispo: true, stock: 25, origine: 'Porto-Novo · fait maison', badge: 'Frais du jour', description: 'Infusion de fleurs d’hibiscus parfumée à la menthe, bouteille de 1 litre à boire bien fraîche.' },
  { id: 'ex-piment', boutique: 'exemple-marche', categorie: 'alimentation', nom: 'Piment moulu 250 g', prix: 1500, dispo: true, stock: 36, origine: 'Séché au soleil', description: 'Piment rouge local séché au soleil puis moulu. Sachet de 250 g au parfum relevé.' },
  { id: 'ex-riz', boutique: 'exemple-marche', categorie: 'alimentation', nom: 'Riz local du terroir 5 kg', prix: 4500, dispo: true, stock: 22, origine: 'Récolte locale · trié', description: 'Sac de 5 kg de riz local trié avec soin, grains fermes qui accompagnent bien les sauces.' },
  { id: 'ex-natte', boutique: 'exemple-marche', categorie: 'maison', nom: 'Natte tressée géométrique', prix: 3000, dispo: true, stock: 11, origine: 'Fait main · fibre naturelle', description: 'Natte tressée à la main aux motifs en losanges. Une touche chaleureuse pour le salon ou la terrasse.' },
  { id: 'ex-collier', boutique: 'exemple-beaute', categorie: 'artisanat', nom: 'Collier laiton & perles d’argile', prix: 8500, dispo: true, stock: 6, origine: 'Pièce artisanale · laiton', badge: 'Pièce unique', description: 'Collier plastron en laiton martelé et perles de terre cuite, façonné à la main.' },
  { id: 'ex-ecouteurs', boutique: 'cotonou-connect', categorie: 'electronique', nom: 'Écouteurs sans fil', prix: 14500, dispo: true, stock: 12, origine: 'Haie Vive · testés sur place', badge: 'Nouveauté', description: 'Écouteurs Bluetooth avec boîtier de charge compact. Autonomie jusqu’à 24 h avec le boîtier.' },
  { id: 'ex-panier', boutique: 'exemple-beaute', categorie: 'artisanat', nom: 'Panier en raphia & anses cuir', prix: 5500, dispo: false, stock: 0, origine: 'Vannerie du Bénin', description: 'Grand panier tressé main en raphia naturel, anses gainées de cuir.' },
];

// Textes légaux et conseils : à relire et à adapter.
export const CONDITIONS = [
  [`Le rôle d'African Shop`, `African Shop est une vitrine : elle met en relation des acheteurs et des commerçants. African Shop n'est pas le vendeur des produits et n'est pas partie à la vente.`],
  ['Commander', `Le bouton « Commander sur WhatsApp » ouvre une conversation avec le commerçant, avec ta commande déjà écrite. La vente se conclut entre toi et lui : prix final, disponibilité, paiement et livraison.`],
  ['Acheter en sécurité', `Vérifie le produit avant de payer quand c'est possible. Préfère le paiement à la remise du produit ou en main propre.\nMéfie-toi d'un prix trop beau pour être vrai ou d'une demande d'argent urgente.\nNe partage jamais un code secret de paiement.`],
  ['Pour les commerçants', `Tu publies seulement des produits légaux, que tu possèdes réellement, avec des prix et des photos exacts. African Shop peut retirer une boutique ou un produit signalé comme trompeur.`],
  ['Signaler un problème', `Écris-nous sur WhatsApp en indiquant le nom de la boutique et le produit concerné.`],
];
