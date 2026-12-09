import { createClient } from '@supabase/supabase-js';

// URL et clé « publishable » : publiques par conception (la sécurité repose sur les règles RLS de Supabase).
// Ne JAMAIS mettre ici la clé service_role.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://nyiievcbciqxvxmerwdm.supabase.co';
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_4ZW9RA9gktscWSW2tuEttw_yRNdnduw';

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
export default supabase;
