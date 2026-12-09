import React, { createContext, useContext, useEffect, useState } from 'react';
import supabase from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

// Les états PULSE et les capsules ECHO sont stockés dans Supabase.
// La confidentialité est garantie par les règles RLS (voir supabase/beyond_social_core.sql).
const ExperienceContext = createContext(null);

const VISIBILITY_TO_DB = { 'Mes contacts': 'contacts', 'Privé': 'private' };
const VISIBILITY_FROM_DB = { contacts: 'Mes contacts', private: 'Privé' };

const toCapsule = (row) => ({
  id: row.id,
  title: row.title,
  unlockAt: new Date(row.unlock_at).getTime(),
  createdAt: new Date(row.created_at).getTime()
});

export function ExperienceProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [pulse, setPulseState] = useState({ label: 'En création', visibility: 'Mes contacts' });
  const [capsules, setCapsules] = useState([]);
  const [error, setError] = useState(null);
  const [mindNodes, setMindNodes] = useState([]);

  const addMindNode = ({ title, parentId }) => {
    setMindNodes(prev => [
      ...prev,
      { id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, title, parentId: parentId ?? null }
    ]);
  };

  // Supprime l'idée et toutes ses sous-idées.
  const removeMindNode = (id) => {
    setMindNodes(prev => {
      const drop = new Set([id]);
      let grew = true;
      while (grew) {
        grew = false;
        prev.forEach(n => {
          if (n.parentId && drop.has(n.parentId) && !drop.has(n.id)) {
            drop.add(n.id);
            grew = true;
          }
        });
      }
      return prev.filter(n => !drop.has(n.id));
    });
  };

  useEffect(() => {
    if (!userId) {
      setCapsules([]);
      return undefined;
    }
    let active = true;
    (async () => {
      const [pulseRes, capsulesRes] = await Promise.all([
        supabase.from('pulse_states').select('label, visibility').eq('user_id', userId).maybeSingle(),
        supabase.from('echo_capsules').select('id, title, unlock_at, created_at').order('unlock_at', { ascending: true })
      ]);
      if (!active) return;
      if (pulseRes.data) {
        setPulseState({
          label: pulseRes.data.label,
          visibility: VISIBILITY_FROM_DB[pulseRes.data.visibility] || 'Mes contacts'
        });
      }
      if (capsulesRes.error) setError(capsulesRes.error.message);
      else setCapsules((capsulesRes.data || []).map(toCapsule));
    })();
    return () => {
      active = false;
    };
  }, [userId]);

  const setPulse = async (next) => {
    setPulseState(next);
    if (!userId) return;
    const { error: e } = await supabase.from('pulse_states').upsert({
      user_id: userId,
      label: next.label,
      visibility: VISIBILITY_TO_DB[next.visibility] || 'contacts',
      updated_at: new Date().toISOString()
    });
    if (e) setError(e.message);
  };

  const addCapsule = async ({ title, body, unlockAt }) => {
    if (!userId) {
      setError('Connecte-toi pour sceller une capsule.');
      return false;
    }
    const { data, error: e } = await supabase
      .from('echo_capsules')
      .insert({ title, body, unlock_at: new Date(unlockAt).toISOString() })
      .select('id, title, unlock_at, created_at')
      .single();
    if (e) {
      setError(e.message);
      return false;
    }
    setCapsules(prev => [...prev, toCapsule(data)].sort((a, b) => a.unlockAt - b.unlockAt));
    return true;
  };

  // Le texte n'est renvoyé que si la date d'ouverture est atteinte (vérifié côté base).
  const openCapsule = async (id) => {
    const { data, error: e } = await supabase.rpc('echo_capsule_open', { p_id: id });
    if (e) throw new Error(e.message);
    return data;
  };

  return (
    <ExperienceContext.Provider value={{ pulse, setPulse, capsules, addCapsule, openCapsule, error, mindNodes, addMindNode, removeMindNode }}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error('useExperience doit être utilisé dans ExperienceProvider');
  return ctx;
}

// Une capsule n'est ouvrable qu'à partir de sa date.
export const isUnlocked = (capsule, now = Date.now()) => capsule.unlockAt <= now;
