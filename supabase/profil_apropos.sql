-- Profil façon Facebook : date de naissance, ville d'origine, situation amoureuse, hobbies, centres d'intérêt.
-- Le signe du zodiaque est calculé dans l'application à partir de la date de naissance.
alter table public.profiles
  add column if not exists birth_date date check (birth_date is null or birth_date >= date '1900-01-01'),
  add column if not exists hometown text check (hometown is null or char_length(hometown) <= 100),
  add column if not exists relationship text check (relationship is null or relationship in ('single','couple','engaged','married','complicated','widowed')),
  add column if not exists hobbies text check (hobbies is null or char_length(hobbies) <= 300),
  add column if not exists interests text check (interests is null or char_length(interests) <= 300);
grant select (birth_date, hometown, relationship, hobbies, interests) on public.profiles to authenticated;
grant update (birth_date, hometown, relationship, hobbies, interests) on public.profiles to authenticated;
