import React, { useState } from 'react';
import { MessageSquare, Orbit } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useExperience, isUnlocked } from '../experiences/ExperienceContext';
import { PORTALS, TOOLS, UPCOMING } from './portalRegistry';
import OmegiaEye from '../components/OmegiaEye';
import OrbitView from '../experiences/OrbitView';
import EchoView from '../experiences/EchoView';
import PulseView from '../experiences/PulseView';
import TimeView from '../experiences/TimeView';
import MindmapView from '../experiences/MindmapView';
import TomorrowView from '../experiences/TomorrowView';
import MemoryView from '../experiences/MemoryView';
import RewindView from '../experiences/RewindView';
import InboxView from '../experiences/InboxView';

const EXPERIENCES = {
  orbit: OrbitView, echo: EchoView, pulse: PulseView, time: TimeView, mindmap: MindmapView,
  tomorrow: TomorrowView, memory: MemoryView, rewind: RewindView, inbox: InboxView
};

function PortalCard({ item, onOpen }) {
  const Icon = item.icon;
  const soon = item.target.type === 'soon';
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      disabled={soon}
      className={`relative text-left rounded-2xl p-4 bg-gradient-to-br ${item.gradient} border border-white/10 transition-transform ${soon ? 'opacity-50 cursor-not-allowed' : 'hover:border-white/30 hover:-translate-y-0.5'}`}
    >
      {soon && <span className="absolute top-2 right-2 text-[9px] font-bold uppercase bg-black/40 text-white px-1.5 py-0.5 rounded-full">Bientôt disponible</span>}
      <Icon className="w-6 h-6 text-white mb-3" />
      <div className="font-black text-sm tracking-wide text-white">{item.name}</div>
      <div className="text-[11px] text-white/80 mt-1">{item.desc}</div>
    </button>
  );
}

export default function CoreHome({ setActiveTab }) {
  const { profile } = useAuth();
  const { pulse, capsules } = useExperience();
  const [openId, setOpenId] = useState(null);
  const OpenedExperience = openId ? EXPERIENCES[openId] : null;
  if (OpenedExperience) return <OpenedExperience onBack={() => setOpenId(null)} setActiveTab={setActiveTab} />;

  const openedCapsules = capsules.filter(c => isUnlocked(c)).length;
  const activePortals = PORTALS.filter(item => item.target.type !== 'soon').length;
  const handleOpen = (item) => {
    const t = item.target;
    if (t.type === 'experience') setOpenId(t.id);
    else if (t.type === 'tab') setActiveTab(t.tab, t.extra);
  };
  const displayName = profile?.full_name || [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || 'Mon espace';
  const handle = profile?.username || profile?.handle || 'membre-omegia';

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-24 text-slate-100 animate-fade-in">
      <section className="relative overflow-hidden rounded-[2rem] border border-purple-500/40 bg-gradient-to-br from-[#100D1B] via-[#24143D] to-[#080D20] p-5 sm:p-7 shadow-2xl shadow-purple-950/30">
        <div className="absolute -top-20 -left-12 w-64 h-64 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 right-0 w-56 h-56 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="relative grid grid-cols-[100px_minmax(0,1fr)] sm:grid-cols-[180px_minmax(0,1fr)] items-center gap-4 sm:gap-7">
          <div className="flex items-center justify-center">
            <div className="relative flex items-center justify-center w-24 h-24 sm:w-40 sm:h-40 rounded-full border border-purple-400/50 bg-slate-950/60 shadow-[0_0_35px_rgba(124,58,237,0.35)]">
              <div className="scale-150 sm:scale-[2.2]"><OmegiaEye size="medium" showModal={false} /></div>
              <span className="absolute -bottom-1 right-1 w-4 h-4 rounded-full bg-cyan-400 border-4 border-[#171027]" />
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs tracking-[0.28em] text-purple-200/80 font-semibold">THE NEXT SOCIAL DIMENSION</p>
            <h1 className="mt-2 text-2xl sm:text-4xl font-black tracking-wide leading-tight">
              <span className="block text-purple-300">OMEGIA</span>
              <span className="block bg-gradient-to-r from-purple-300 via-cyan-300 to-blue-300 bg-clip-text text-transparent">BEYOND THE</span>
              <span className="block bg-gradient-to-r from-purple-300 via-cyan-300 to-blue-300 bg-clip-text text-transparent">SOCIAL UNIVERSE</span>
            </h1>
            <span className="inline-flex mt-3 px-3 py-1 rounded-full border border-purple-400/40 bg-purple-950/60 text-[11px] text-purple-200">Concept NEBULA · v3.0</span>
            <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">Un espace unique, des univers connectés et des expériences sociales qui évoluent avec toi.</p>
          </div>
        </div>
        <div className="mt-6 pt-4 border-t border-purple-400/20 flex gap-2 overflow-x-auto scrollbar-none">
          <span className="shrink-0 px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-violet-600 text-white text-xs font-bold">🌌 CORE · Accueil</span>
          <button type="button" onClick={() => setOpenId('orbit')} className="shrink-0 px-4 py-2 rounded-full bg-slate-950/60 border border-slate-700 text-slate-300 text-xs font-semibold"><Orbit className="inline w-3.5 h-3.5 mr-1" /> ORBIT</button>
          <button type="button" onClick={() => setOpenId('echo')} className="shrink-0 px-4 py-2 rounded-full bg-slate-950/60 border border-slate-700 text-slate-300 text-xs font-semibold"><MessageSquare className="inline w-3.5 h-3.5 mr-1" /> ECHO</button>
        </div>
      </section>

      <section className="rounded-3xl border border-purple-500/30 bg-gradient-to-br from-[#100D1B] to-[#111329] p-5 text-center shadow-xl shadow-purple-950/20">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xs sm:text-sm tracking-[0.16em] text-purple-200 font-semibold">NOYAU PERSONNEL Ω</h2>
          <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] text-emerald-300"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Connecté</span>
        </div>
        <button type="button" onClick={() => setActiveTab('profile')} className="mx-auto mt-5 flex flex-col items-center rounded-2xl px-5 py-2 hover:bg-white/5">
          <span className="w-24 h-24 rounded-full border-[3px] border-transparent bg-gradient-to-br from-purple-500 to-cyan-400 p-[3px] shadow-[0_0_25px_rgba(124,58,237,0.25)]">
            <span className="w-full h-full rounded-full bg-[#100D1B] flex items-center justify-center text-5xl font-serif text-purple-200">Ω</span>
          </span>
          <span className="mt-3 text-lg font-semibold text-white">{displayName}</span>
          <span className="text-sm text-slate-400">@{handle}</span>
          <span className="mt-2 text-xs text-purple-300">Voir mon profil personnel</span>
        </button>
        <div className="mt-5 pt-4 border-t border-slate-800 grid grid-cols-3 gap-2">
          <div><div className="text-xl font-bold text-white">{PORTALS.length}</div><div className="text-[10px] text-slate-400">Portails</div></div>
          <div><div className="text-xl font-bold text-cyan-300">{activePortals}</div><div className="text-[10px] text-slate-400">Expériences actives</div></div>
          <div><div className="text-xl font-bold text-amber-300">{openedCapsules}</div><div className="text-[10px] text-slate-400">Capsules ouvrables</div></div>
        </div>
        <p className="mt-3 text-xs text-slate-400">{pulse.label}</p>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3 gap-2">
          <h2 className="text-sm font-bold text-white">Les 11 innovations OMEGIA</h2>
          <span className="text-[10px] text-slate-500">Explorer les univers</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {PORTALS.map(p => <PortalCard key={p.id} item={p} onOpen={handleOpen} />)}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-bold text-white mb-3">Outils personnels</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {TOOLS.map(t => <PortalCard key={t.id} item={t} onOpen={handleOpen} />)}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-bold text-white mb-3">Univers en préparation</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {UPCOMING.map(u => <PortalCard key={u.id} item={u} onOpen={handleOpen} />)}
        </div>
      </section>
    </div>
  );
}
