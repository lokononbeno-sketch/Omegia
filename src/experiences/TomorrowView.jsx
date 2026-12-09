import React, { useEffect, useState, useCallback } from 'react';
import { ThumbsUp, Lock } from 'lucide-react';
import supabase from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import ExperienceHeader from './ExperienceHeader';

// TOMORROW : projets communautaires, propositions et votes (un vote par personne et par proposition).
export default function TomorrowView({ onBack }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [projects, setProjects] = useState([]);
  const [selected, setSelected] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [votes, setVotes] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [proposalText, setProposalText] = useState('');
  const [error, setError] = useState(null);

  const loadProjects = useCallback(async () => {
    const { data, error: e } = await supabase
      .from('tomorrow_projects')
      .select('id, author_id, title, description, status, created_at')
      .order('created_at', { ascending: false })
      .limit(30);
    if (e) setError(e.message); else setProjects(data || []);
  }, []);

  const loadProject = useCallback(async (projectId) => {
    const { data: props, error: pErr } = await supabase
      .from('tomorrow_proposals')
      .select('id, author_id, body, created_at')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true });
    if (pErr) return setError(pErr.message);
    setProposals(props || []);
    const ids = (props || []).map(p => p.id);
    if (ids.length === 0) return setVotes([]);
    const { data: vs, error: vErr } = await supabase
      .from('tomorrow_votes')
      .select('proposal_id, user_id')
      .in('proposal_id', ids);
    if (vErr) setError(vErr.message); else setVotes(vs || []);
  }, []);

  useEffect(() => { if (userId) loadProjects(); }, [userId, loadProjects]);
  useEffect(() => { if (selected) loadProject(selected.id); }, [selected, loadProject]);

  const createProject = async () => {
    if (title.trim().length < 2) return;
    const { error: e } = await supabase.from('tomorrow_projects').insert({ title: title.trim(), description: description.trim() });
    if (e) return setError(e.message);
    setTitle(''); setDescription(''); loadProjects();
  };

  const propose = async () => {
    if (!selected || !proposalText.trim()) return;
    const { error: e } = await supabase.from('tomorrow_proposals').insert({ project_id: selected.id, body: proposalText.trim() });
    if (e) return setError(e.message);
    setProposalText(''); loadProject(selected.id);
  };

  const toggleVote = async (proposalId) => {
    const mine = votes.some(v => v.proposal_id === proposalId && v.user_id === userId);
    const { error: e } = mine
      ? await supabase.from('tomorrow_votes').delete().eq('proposal_id', proposalId).eq('user_id', userId)
      : await supabase.from('tomorrow_votes').insert({ proposal_id: proposalId });
    if (e) return setError(e.message);
    loadProject(selected.id);
  };

  const closeProject = async () => {
    const { error: e } = await supabase.from('tomorrow_projects').update({ status: 'closed' }).eq('id', selected.id);
    if (e) return setError(e.message);
    setSelected({ ...selected, status: 'closed' }); loadProjects();
  };

  if (selected) {
    const isAuthor = selected.author_id === userId;
    return (
      <div className="max-w-xl mx-auto pb-24">
        <ExperienceHeader title={selected.title} subtitle={selected.description || 'Projet communautaire'} onBack={() => setSelected(null)} />
        {error && <p className="text-xs text-red-400 mb-3">{error}</p>}
        {selected.status === 'closed' && <p className="text-xs text-amber-300 mb-3 flex items-center gap-1"><Lock className="w-3 h-3" /> Projet clos : plus de propositions.</p>}
        <div className="space-y-2">
          {proposals.length === 0 && <p className="text-sm text-slate-500">Aucune proposition pour l'instant.</p>}
          {proposals.map(p => {
            const count = votes.filter(v => v.proposal_id === p.id).length;
            const mine = votes.some(v => v.proposal_id === p.id && v.user_id === userId);
            return (
              <div key={p.id} className="flex items-center justify-between gap-3 bg-emerald-900/30 border border-emerald-500/30 rounded-xl px-3 py-2">
                <span className="text-sm text-white break-words">{p.body}</span>
                <button onClick={() => toggleVote(p.id)} className={`shrink-0 flex items-center gap-1 text-xs px-2 py-1 rounded-full ${mine ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`}>
                  <ThumbsUp className="w-3 h-3" /> {count}
                </button>
              </div>
            );
          })}
        </div>
        {selected.status === 'open' && (
          <div className="mt-4 flex gap-2">
            <input value={proposalText} onChange={e => setProposalText(e.target.value)} placeholder="Une proposition" className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm" />
            <button onClick={propose} disabled={!proposalText.trim()} className="px-3 rounded-xl bg-emerald-600 text-white text-sm font-bold disabled:opacity-40">Proposer</button>
          </div>
        )}
        {isAuthor && selected.status === 'open' && (
          <button onClick={closeProject} className="mt-6 text-xs text-amber-300 underline">Clore le projet</button>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto pb-24">
      <ExperienceHeader title="TOMORROW" subtitle="Des projets, des propositions, des votes" onBack={onBack} />
      {error && <p className="text-xs text-red-400 mb-3">{error}</p>}
      <div className="bg-slate-900/70 border border-emerald-500/30 rounded-2xl p-4 space-y-2">
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Titre du projet" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm" />
        <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description (facultative)" rows={2} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm" />
        <button onClick={createProject} disabled={title.trim().length < 2} className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-bold disabled:opacity-40">Créer le projet</button>
      </div>
      <div className="mt-6 space-y-2">
        {projects.length === 0 && <p className="text-sm text-slate-500 text-center">Aucun projet pour le moment.</p>}
        {projects.map(p => (
          <button key={p.id} onClick={() => setSelected(p)} className="w-full text-left bg-slate-900/60 border border-slate-800 rounded-2xl p-4 hover:border-emerald-500/40">
            <div className="font-bold text-white flex items-center gap-2">
              {p.title} {p.status === 'closed' && <span className="text-[10px] uppercase text-amber-300">clos</span>}
            </div>
            {p.description && <div className="text-xs text-slate-400 mt-1">{p.description}</div>}
          </button>
        ))}
      </div>
    </div>
  );
}
