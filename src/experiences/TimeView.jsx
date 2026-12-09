import React from 'react';
import { useExperience, isUnlocked } from './ExperienceContext';
import ExperienceHeader from './ExperienceHeader';

export default function TimeView({ onBack }) {
  const { capsules } = useExperience();
  const now = Date.now();
  const sorted = [...capsules].sort((a, b) => a.unlockAt - b.unlockAt);
  const opened = capsules.filter(c => isUnlocked(c, now)).length;
  const sealed = capsules.length - opened;
  const thisYear = new Date().getFullYear();
  const createdThisYear = capsules.filter(c => new Date(c.createdAt).getFullYear() === thisYear).length;

  return (
    <div className="max-w-xl mx-auto pb-24">
      <ExperienceHeader
        title="TIME"
        subtitle="Le fil de tes capsules datées"
        onBack={onBack}
      />

      <div className="grid grid-cols-3 gap-3 mb-6">
        <Stat label="Scellées" value={sealed} />
        <Stat label="Ouvrables" value={opened} />
        <Stat label={`Créées en ${thisYear}`} value={createdThisYear} />
      </div>

      {sorted.length === 0 ? (
        <p className="text-center text-sm text-slate-500">
          Crée une capsule depuis ECHO pour voir ta chronologie ici.
        </p>
      ) : (
        <ol className="relative border-l border-pink-500/40 ml-3 space-y-5">
          {sorted.map(c => (
            <li key={c.id} className="ml-5">
              <span className={`absolute -left-[7px] w-3 h-3 rounded-full ${isUnlocked(c, now) ? 'bg-pink-400' : 'bg-slate-600'}`} />
              <div className="text-xs text-pink-300 font-bold">
                {new Date(c.unlockAt).toLocaleDateString('fr-FR')}
              </div>
              <div className="text-white font-semibold">{c.title}</div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="bg-slate-900/70 border border-pink-500/30 rounded-2xl p-3 text-center">
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="text-[11px] text-slate-400">{label}</div>
    </div>
  );
}
