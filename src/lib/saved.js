import { useEffect, useState } from 'react';
import supabase from './supabase';

// Publications enregistrées : chargées une fois, partagées entre toutes les cartes du fil.
let ids = null;
let loading = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export function loadSaved() {
  if (ids) return Promise.resolve(ids);
  if (!loading) {
    loading = supabase.from('saved_posts').select('post_id').then(({ data }) => {
      ids = new Set((data || []).map((r) => r.post_id));
      loading = null;
      emit();
      return ids;
    });
  }
  return loading;
}

export function resetSaved() {
  ids = null;
  loading = null;
  emit();
}

export async function toggleSaved(postId) {
  const set = await loadSaved();
  if (set.has(postId)) {
    const { error } = await supabase.from('saved_posts').delete().eq('post_id', postId);
    if (!error) set.delete(postId);
  } else {
    const { error } = await supabase.from('saved_posts').insert({ post_id: postId });
    if (!error) set.add(postId);
  }
  emit();
}

export function useSaved(postId) {
  const [, tick] = useState(0);
  useEffect(() => {
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    loadSaved();
    return () => { listeners.delete(l); };
  }, []);
  return ids ? ids.has(postId) : false;
}
