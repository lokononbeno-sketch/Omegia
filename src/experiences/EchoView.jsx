import React, { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { useExperience, isUnlocked } from './ExperienceContext';
import ExperienceHeader from './ExperienceHeader';

export default function EchoView({ onBack }) {
  const { capsules, addCapsule, openCapsule, error } = useExperience();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [unlockDate, setUnlockDate] = useState('');
  const [opened, setOpened] = useState({});
  const [busy, setBusy] = useState(false);
  const [openError, setOpenError] = useState(null);

  const today = new Date().toISOString().slice(0, 10);
  const canSeal = title.trim() && body.trim() && unlockDate && unlockDate > today && !busy;

  const seal = async () => {
    if (!canSeal) return;
    setBusy(true);
    const ok = await addCapsule({
      title: title.trim(),
      body: body.trim(),
      unlockAt: new Date(`${unlockDate}T00:00:00`).getTime()
    });
    setBusy(false);
    if (ok) {
      setTitle('');
      setBody('');
      setUnlockDate('');
    }
  };

  const reveal = async (id) => {
    setOpenError(null);
    try {
      const text = await openCapsule(id);
      setOpened(prev => ({ ...prev, [id]: text }));
    } catch (e) {
      setOpenError(e.message);
    }
  };

  return (
    <div className="max-w-xl mx-auto pb-24">
      <ExperienceHeader
        title="ECHO"
        subtitle="Un message scellé, lisible à la date de ton choix"
        onBack={onBack}
      />

      <div className="bg-slate-900/70 border border-cyan-500/30 rounded-2xl p-4 space-y-3">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Titre de la capsule"
          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm"
        />
        <textarea
          value={body}
          onChange={e => setBody(e.target.value)}
          placeholder="Ton message pour plus tard…"
          rows={4}
          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm"
        />
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <input
            type="date"
            value={unlockDate}
            min={today}
            onChange={e => setUnlockDate(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm"
          />
          <button
            onClick={seal}
            disabled={!canSeal}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-bold disabled:opacity-40"
          >
            {busy ? 'Scellement…' : 'Sceller la capsule'}
          </button>
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>

      <div className="mt-6 space-y-3">
        {openError && <p className="text-xs text-red-400">{openError}</p>}
        {capsules.length === 0 && (
          <p className="text-center text-sm text-slate-500">Aucune capsule scellée pour le moment.</p>
        )}
        {capsules.map(c => {
          const open = isUnlocked(c);
          const Icon = open ? Unlock : Lock;
          return (
            <div key={c.id} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-white font-bold">
                <Icon className="w-4 h-4 text-cyan-300" /> {c.title}
              </div>
              {!open && (
                <p className="mt-2 text-xs text-slate-400">
                  Scellée jusqu'au {new Date(c.unlockAt).toLocaleDateString('fr-FR')}
                </p>
              )}
              {open && opened[c.id] === undefined && (
                <button
                  onClick={() => reveal(c.id)}
                  className="mt-3 px-3 py-1.5 rounded-full bg-cyan-600/20 border border-cyan-500/40 text-cyan-200 text-xs font-semibold"
                >
                  Ouvrir la capsule
                </button>
              )}
              {open && opened[c.id] !== undefined && (
                <p className="mt-2 text-sm text-slate-300 whitespace-pre-line">{opened[c.id]}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
