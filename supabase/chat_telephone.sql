-- OMEGIA Chat (v2) : discussion par numéro de téléphone (numéros non vérifiés par SMS pour l'instant).
alter table public.conversations add column if not exists channel text not null default 'media' check (channel in ('media','chat'));

create table if not exists public.user_phones (
  user_id uuid primary key references auth.users(id) on delete cascade,
  phone text not null,
  verified boolean not null default false,
  updated_at timestamptz not null default now()
);
create index if not exists user_phones_phone_idx on public.user_phones(phone);
alter table public.user_phones enable row level security;
create policy phones_select_own on public.user_phones for select to authenticated using (user_id = auth.uid());
create policy phones_delete_own on public.user_phones for delete to authenticated using (user_id = auth.uid());

-- omegia_set_my_phone(p) et omegia_find_by_phone(p) : fonctions security definer (voir la migration omegia_chat_telephone dans Supabase).
