import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useExperience } from './ExperienceContext';
import ExperienceHeader from './ExperienceHeader';

// Carte d'idées locale à la session : pas encore enregistrée dans Supabase.
export default function MindmapView({ onBack }) {
  const { mindNodes, addMindNode, removeMindNode } = useExperience();
  const [text, setText] = useState('');
  const [parentId, setParentId] = useState(null);

  const add = () => {
    if (!text.trim()) return;
    addMindNode({ title: text.trim(), parentId });
    setText('');
  };

  const childrenOf = (id) => mindNodes.filter(n => n.parentId === id);
  const roots = mindNodes.filter(n => n.parentId === null);
  const parentTitle = mindNodes.find(n => n.id === parentId)?.title;

  const renderNode = (node, depth) => (
    <div key={node.id} style={{ marginLeft: depth * 16 }} className="mt-2">
      <div className="flex items-center justify-between gap-2 bg-violet-900/40 border border-violet-500/30 rounded-xl px-3 py-2">
        <span className="text-sm text-white break-words">{node.title}</span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setParentId(node.id)}
            className="text-[11px] px-2 py-1 rounded-full bg-violet-600/50 text-violet-100"
          >
            + sous-idée
          </button>
          <button
            onClick={() => removeMindNode(node.id)}
            className="p-1 rounded-full text-slate-400 hover:text-red-400"
            aria-label="Supprimer l'idée"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      {childrenOf(node.id).map(c => renderNode(c, depth + 1))}
    </div>
  );

  return (
    <div className="max-w-xl mx-auto pb-24">
      <ExperienceHeader
        title="MINDMAP"
        subtitle="Une carte de tes idées, branche par branche"
        onBack={onBack}
      />

      <div className="flex gap-2">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') add(); }}
          placeholder={parentTitle ? `Sous-idée de « ${parentTitle} »` : 'Une nouvelle idée'}
          className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm"
        />
        <button
          onClick={add}
          disabled={!text.trim()}
          className="px-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-800 text-white disabled:opacity-40"
          aria-label="Ajouter"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
      {parentId && (
        <button onClick={() => setParentId(null)} className="mt-2 text-xs text-violet-300 underline">
          Revenir à une idée principale
        </button>
      )}

      <div className="mt-6">
        {roots.length === 0 && (
          <p className="text-center text-sm text-slate-500">Commence par une idée principale.</p>
        )}
        {roots.map(r => renderNode(r, 0))}
      </div>

      <p className="mt-6 text-xs text-slate-500">
        La carte reste dans cette session. Elle sera enregistrée quand les tables MINDMAP seront créées.
      </p>
    </div>
  );
}
