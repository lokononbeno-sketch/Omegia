-- Publications enregistrées (menu « Enregistrements »). Déjà appliqué sur le projet Supabase.
create table if not exists public.saved_posts (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
alter table public.saved_posts enable row level security;
create policy saved_posts_read on public.saved_posts for select to authenticated using (user_id = auth.uid());
create policy saved_posts_insert on public.saved_posts for insert to authenticated with check (user_id = auth.uid());
create policy saved_posts_delete on public.saved_posts for delete to authenticated using (user_id = auth.uid());
