-- Profil enrichi, réponses aux commentaires, suggestions d'amis (déjà appliqué : migration omegia_profil_reponses_suggestions).
alter table public.profiles
  add column if not exists whatsapp text check (whatsapp is null or char_length(whatsapp) <= 30),
  add column if not exists facebook_url text check (facebook_url is null or char_length(facebook_url) <= 200),
  add column if not exists instagram_url text check (instagram_url is null or char_length(instagram_url) <= 200),
  add column if not exists tiktok_url text check (tiktok_url is null or char_length(tiktok_url) <= 200);
grant select (whatsapp, facebook_url, instagram_url, tiktok_url) on public.profiles to authenticated;
grant update (whatsapp, facebook_url, instagram_url, tiktok_url) on public.profiles to authenticated;
alter table public.post_comments add column if not exists parent_id uuid references public.post_comments(id) on delete cascade;
-- fonction omegia_suggest_friends(lim) : voir la migration dans Supabase.
