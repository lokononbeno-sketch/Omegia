-- OMEGIA v2 (interface React) : rôles et statistiques admin.
-- À exécuter une fois dans Supabase > SQL Editor (peut être relancé sans risque).

alter table public.profiles add column if not exists is_admin boolean not null default false;
alter table public.profiles add column if not exists is_verified boolean not null default false;

-- Sécurité : les membres n'ont le droit de modifier que certaines colonnes de leur profil
-- (voir schema.sql : grant update (first_name, ..., updated_at)). Ils ne peuvent donc PAS
-- se donner eux-mêmes is_admin / is_verified. Seul toi, depuis le SQL Editor, le peux.

-- Statistiques globales (nombres uniquement, jamais le contenu des messages), réservées aux admins.
create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and is_admin) then
    raise exception 'forbidden';
  end if;
  return jsonb_build_object(
    'members', (select count(*) from public.profiles),
    'posts', (select count(*) from public.posts),
    'stories', (select count(*) from public.stories where expires_at > now()),
    'conversations', (select count(*) from public.conversations),
    'messages', (select count(*) from public.messages)
  );
end $$;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

-- Pour te donner le rôle admin (remplace l'e-mail par le tien) :
-- update public.profiles set is_admin = true, is_verified = true
--   where id = (select id from auth.users where email = 'TON_EMAIL');
