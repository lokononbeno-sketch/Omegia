import React from 'react';
import { useExperience } from './ExperienceContext';
import ExperienceHeader from './ExperienceHeader';

const STATES = [
  'Disponible',
  'En découverte',
  'En création',
  'Besoin de discuter',
  'En apprentissage',
  'En compétition',
  'Mode tranquille'
];

const VISIBILITY = ['Mes contacts', 'Privé'];

export default function PulseView({ onBack }) {
  const { pulse, setPulse, error } = useExperience();

  return (
    <div className="max-w-xl mx-auto pb-24">
      <ExperienceHeader
        title="PULSE"
        subtitle="Dis ce que tu veux vivre maintenant, si tu le souhaites"
        onBack={onBack}
      />

      <div className="grid grid-cols-2 gap-3">
        {STATES.map(s => (
          <button
            key={s}
            onClick={() => setPulse({ ...pulse, label: s })}
            className={`p-3 rounded-2xl border text-sm font-semibold text-left transition-colors ${
              pulse.label === s
                ? 'border-amber-400 bg-amber-500/20 text-white'
                : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">Qui peut le voir</div>
        <div className="flex gap-2">
          {VISIBILITY.map(v => (
            <button
              key={v}
              onClick={() => setPulse({ ...pulse, visibility: v })}
              className={`px-4 py-2 rounded-full text-sm font-bold ${
                pulse.visibility === v ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mt-4 text-xs text-red-400">{error}</p>}
      <p className="mt-6 text-xs text-slate-500">
        Ton état est enregistré sur ton compte. Tes contacts ne le voient que si tu choisis « Mes contacts ».
        Aucune émotion n'est analysée.
      </p>
    </div>
  );
}
