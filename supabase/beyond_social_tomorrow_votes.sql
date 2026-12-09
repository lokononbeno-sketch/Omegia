-- TOMORROW : projets communautaires, propositions et votes (DEMOCRACY)
-- Déjà appliqué sur le projet Supabase.
create table if not exists public.tomorrow_projects (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 100),
  description text not null default '' check (char_length(description) <= 1000),
  status text not null default 'open' check (status in ('open','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.tomorrow_proposals (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.tomorrow_projects(id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);

create table if not exists public.tomorrow_votes (
  proposal_id uuid not null references public.tomorrow_proposals(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (proposal_id, user_id)
);

alter table public.tomorrow_projects enable row level security;
alter table public.tomorrow_proposals enable row level security;
alter table public.tomorrow_votes enable row level security;

create policy tomorrow_projects_read on public.tomorrow_projects for select to authenticated using (true);
create policy tomorrow_projects_insert on public.tomorrow_projects for insert to authenticated with check (author_id = auth.uid());
create policy tomorrow_projects_update on public.tomorrow_projects for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy tomorrow_projects_delete on public.tomorrow_projects for delete to authenticated using (author_id = auth.uid());

create policy tomorrow_proposals_read on public.tomorrow_proposals for select to authenticated using (true);
create policy tomorrow_proposals_insert on public.tomorrow_proposals for insert to authenticated with check (
  author_id = auth.uid() and exists (select 1 from public.tomorrow_projects p where p.id = project_id and p.status = 'open')
);
create policy tomorrow_proposals_delete on public.tomorrow_proposals for delete to authenticated using (author_id = auth.uid());

create policy tomorrow_votes_read on public.tomorrow_votes for select to authenticated using (true);
create policy tomorrow_votes_insert on public.tomorrow_votes for insert to authenticated with check (user_id = auth.uid());
create policy tomorrow_votes_delete on public.tomorrow_votes for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.tomorrow_projects to authenticated;
grant select, insert, delete on public.tomorrow_proposals to authenticated;
grant select, insert, delete on public.tomorrow_votes to authenticated;
revoke all on public.tomorrow_projects, public.tomorrow_proposals, public.tomorrow_votes from anon;
