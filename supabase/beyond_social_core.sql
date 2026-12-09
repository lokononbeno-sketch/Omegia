-- Migration Core Ω (déjà appliquée sur le projet Supabase)

-- 1. Durcissement : retirer l'exécution anonyme des fonctions SECURITY DEFINER
revoke execute on function public.community_cleanup() from anon;
revoke execute on function public.omegia_is_admin() from anon;
revoke execute on function public.omegia_live_decide(uuid, boolean) from anon;
revoke execute on function public.omegia_premium_decide(uuid, boolean) from anon;
revoke execute on function public.omegia_reel_view(uuid) from anon;
revoke execute on function public.omegia_touch_streak() from anon;

-- 2. search_path fixe sur les fonctions signalées
alter function public.messages_guard_is_auto() set search_path = public, pg_temp;
alter function public.profile_phones_guard() set search_path = public, pg_temp;

-- 3. ECHO : capsules scellées
create table if not exists public.echo_capsules (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  body text not null check (char_length(body) between 1 and 5000),
  unlock_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.echo_capsules enable row level security;

drop policy if exists echo_capsules_select_author on public.echo_capsules;
create policy echo_capsules_select_author on public.echo_capsules
  for select to authenticated using (author_id = auth.uid());

drop policy if exists echo_capsules_insert_author on public.echo_capsules;
create policy echo_capsules_insert_author on public.echo_capsules
  for insert to authenticated with check (author_id = auth.uid() and unlock_at > now());

drop policy if exists echo_capsules_delete_author on public.echo_capsules;
create policy echo_capsules_delete_author on public.echo_capsules
  for delete to authenticated using (author_id = auth.uid());

-- Le texte n'est jamais lisible directement : il passe par une fonction qui vérifie la date.
revoke all on public.echo_capsules from anon, authenticated;
grant select (id, author_id, title, unlock_at, created_at) on public.echo_capsules to authenticated;
grant insert (author_id, title, body, unlock_at) on public.echo_capsules to authenticated;
grant delete on public.echo_capsules to authenticated;

create or replace function public.echo_capsule_open(p_id uuid)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare b text;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  select body into b from public.echo_capsules
    where id = p_id and author_id = auth.uid() and unlock_at <= now();
  if not found then raise exception 'Capsule scellée ou introuvable'; end if;
  return b;
end $$;

revoke execute on function public.echo_capsule_open(uuid) from public, anon;
grant execute on function public.echo_capsule_open(uuid) to authenticated;

-- 4. PULSE : état choisi et visibilité
create table if not exists public.pulse_states (
  user_id uuid primary key default auth.uid() references public.profiles(id) on delete cascade,
  label text not null check (label in ('Disponible','En découverte','En création','Besoin de discuter','En apprentissage','En compétition','Mode tranquille')),
  visibility text not null default 'contacts' check (visibility in ('contacts','private')),
  updated_at timestamptz not null default now()
);

alter table public.pulse_states enable row level security;

drop policy if exists pulse_select_own on public.pulse_states;
create policy pulse_select_own on public.pulse_states
  for select to authenticated using (user_id = auth.uid());

drop policy if exists pulse_select_friends on public.pulse_states;
create policy pulse_select_friends on public.pulse_states
  for select to authenticated using (visibility = 'contacts' and public.omegia_are_friends(user_id, auth.uid()));

drop policy if exists pulse_insert_own on public.pulse_states;
create policy pulse_insert_own on public.pulse_states
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists pulse_update_own on public.pulse_states;
create policy pulse_update_own on public.pulse_states
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke all on public.pulse_states from anon;
grant select, insert, update on public.pulse_states to authenticated;
