import supabase from './supabase';

// Ajoute le profil de l'auteur à des lignes dont author_id pointe vers auth.users (pas de jointure directe possible).
export async function attachAuthors(rows, col = 'author_id') {
  const ids = [...new Set(rows.map((r) => r[col]).filter(Boolean))];
  if (!ids.length) return rows;
  const { data } = await supabase.from('profiles').select('*').in('id', ids);
  const map = Object.fromEntries((data || []).map((p) => [p.id, p]));
  return rows.map((r) => ({ ...r, author: map[r[col]] }));
}
