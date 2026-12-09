-- Actualités automatiques (déjà appliqué sur le projet Supabase le 3 déc. 2026).
-- La fonction serveur `fetch-news` (supabase/functions/fetch-news/index.ts) lit des flux RSS et remplit cette table.
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  url text not null unique,
  title text not null,
  summary text,
  image_url text,
  source text not null,
  category text not null default 'monde',
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists news_published_idx on public.news (published_at desc);
create index if not exists news_category_idx on public.news (category, published_at desc);
alter table public.news enable row level security;
drop policy if exists "news_lecture_membres" on public.news;
create policy "news_lecture_membres" on public.news for select to authenticated using (true);

-- Lancement automatique toutes les 20 minutes (pg_cron + pg_net), avec la clé publique (anon) du projet :
-- select cron.schedule('fetch-news', '*/20 * * * *', $$ select net.http_post(url := 'https://<projet>.supabase.co/functions/v1/fetch-news', headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer <clé anon>'), body := '{}'::jsonb, timeout_milliseconds := 30000); $$);
