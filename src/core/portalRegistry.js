import { Orbit, MessageSquare, Compass, Globe, Zap, Clock, Users, Layout, Share2, Award, Rocket, Infinity as InfinityIcon, Sparkles, Inbox, Bot, Languages, ShoppingBag, Lock, MapPin, ScrollText, WifiOff, Link, IdCard, GraduationCap, DoorOpen } from 'lucide-react';

// target.type :
// - 'experience' : vue locale du Core (src/experiences)
// - 'tab'        : onglet existant de l'application (goTab)
// - 'soon'       : module pas encore disponible
export const PORTALS = [
  { id: 'orbit', name: 'ORBIT', icon: Orbit, gradient: 'from-purple-600 to-indigo-600', desc: 'Tes contacts en constellation', target: { type: 'experience', id: 'orbit' } },
  { id: 'echo', name: 'ECHO', icon: MessageSquare, gradient: 'from-cyan-600 to-blue-600', desc: 'Capsules et messages scellés', target: { type: 'experience', id: 'echo' } },
  { id: 'portals', name: 'PORTALS', icon: Compass, gradient: 'from-indigo-600 to-purple-800', desc: 'Trouvailles et découvertes', target: { type: 'tab', tab: 'discover' } },
  { id: 'worlds', name: 'WORLDS', icon: Globe, gradient: 'from-emerald-600 to-teal-700', desc: 'Groupes et communautés', target: { type: 'tab', tab: 'groups', extra: 'group' } },
  { id: 'pulse', name: 'PULSE', icon: Zap, gradient: 'from-amber-500 to-orange-600', desc: 'Ton état, choisi volontairement', target: { type: 'experience', id: 'pulse' } },
  { id: 'time', name: 'TIME', icon: Clock, gradient: 'from-pink-600 to-rose-700', desc: 'Chronologie de tes capsules', target: { type: 'experience', id: 'time' } },
  { id: 'identity', name: 'MULTI-IDENTITY', icon: Users, gradient: 'from-purple-500 to-pink-600', desc: 'Plusieurs facettes, un compte', target: { type: 'soon' } },
  { id: 'synchro', name: 'SYNCHRO', icon: Layout, gradient: 'from-blue-600 to-indigo-700', desc: 'Créer ensemble à distance', target: { type: 'soon' } },
  { id: 'mindmap', name: 'MINDMAP', icon: Share2, gradient: 'from-violet-600 to-purple-900', desc: 'Carte de tes idées', target: { type: 'experience', id: 'mindmap' } },
  { id: 'quest', name: 'SECRET QUEST', icon: Award, gradient: 'from-amber-600 to-yellow-600', desc: 'Jeux et défis', target: { type: 'tab', tab: 'games' } },
  { id: 'tomorrow', name: 'TOMORROW', icon: Rocket, gradient: 'from-cyan-500 to-emerald-600', desc: 'Projets, propositions et votes', target: { type: 'experience', id: 'tomorrow' } }
];

// Outils déjà présents dans le second dossier : MEMORY, REWIND et UNIVERSAL INBOX.
export const TOOLS = [
  { id: 'memory', name: 'MEMORY', icon: InfinityIcon, gradient: 'from-slate-600 to-slate-800', desc: 'Retrouver tes publications et capsules', target: { type: 'experience', id: 'memory' } },
  { id: 'rewind', name: 'REWIND', icon: Sparkles, gradient: 'from-fuchsia-600 to-violet-700', desc: 'Ton récapitulatif de l’année', target: { type: 'experience', id: 'rewind' } },
  { id: 'inbox', name: 'INBOX', icon: Inbox, gradient: 'from-sky-600 to-blue-800', desc: 'Demandes, pokes et notifications', target: { type: 'experience', id: 'inbox' } }
];

// Le réglage SIGNAL existe déjà dans SettingsPanels : on le rend directement accessible.
// Les autres modules restent annoncés comme à venir tant que leurs services ne sont pas développés.
export const UPCOMING = [
  { id: 'ai-companion', name: 'AI COMPANION', icon: Bot, gradient: 'from-indigo-600 to-violet-700', desc: 'Assistant qui ne fait rien sans ton accord', target: { type: 'soon' } },
  { id: 'live-translate', name: 'LIVE TRANSLATE', icon: Languages, gradient: 'from-teal-600 to-cyan-700', desc: 'Traduction, après mesure de qualité', target: { type: 'soon' } },
  { id: 'exchange', name: 'EXCHANGE', icon: ShoppingBag, gradient: 'from-orange-600 to-amber-700', desc: 'Marché intégré', target: { type: 'soon' } },
  { id: 'vault', name: 'VAULT', icon: Lock, gradient: 'from-yellow-700 to-stone-800', desc: 'Coffre privé chiffré', target: { type: 'soon' } },
  { id: 'live-map', name: 'LIVE MAP', icon: MapPin, gradient: 'from-green-600 to-emerald-800', desc: 'Activités publiques sur une carte', target: { type: 'soon' } },
  { id: 'legacy', name: 'LEGACY', icon: ScrollText, gradient: 'from-stone-600 to-neutral-800', desc: 'Transmission choisie', target: { type: 'soon' } },
  { id: 'signal', name: 'SIGNAL', icon: WifiOff, gradient: 'from-zinc-600 to-slate-800', desc: 'Mode faible connexion et hors ligne', target: { type: 'tab', tab: 'settings', extra: 'soon:Utilisation de données mobiles' } },
  { id: 'bridge', name: 'BRIDGE', icon: Link, gradient: 'from-blue-700 to-slate-800', desc: 'Connexions externes autorisées', target: { type: 'soon' } },
  { id: 'rooms', name: 'ROOMS', icon: DoorOpen, gradient: 'from-cyan-700 to-sky-900', desc: 'Salles temporaires', target: { type: 'soon' } },
  { id: 'passport', name: 'CREATOR PASSPORT', icon: IdCard, gradient: 'from-fuchsia-700 to-purple-900', desc: 'Portfolio créateur', target: { type: 'soon' } },
  { id: 'learning', name: 'LEARNING', icon: GraduationCap, gradient: 'from-lime-700 to-green-900', desc: 'Cours et groupes d’étude', target: { type: 'soon' } }
];
