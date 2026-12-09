import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function ExperienceHeader({ title, subtitle, onBack }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <button
        onClick={onBack}
        className="p-2 rounded-full bg-slate-800/70 hover:bg-slate-700 transition-colors"
        aria-label="Retour au Core"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      <div>
        <h2 className="font-black text-xl tracking-wider text-white">{title}</h2>
        {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
      </div>
    </div>
  );
}
