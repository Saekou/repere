-- Mise à jour 2 : étiquettes personnalisées + « Envie d'y aller ». À lancer une fois dans SQL Editor.
alter table public.places add column if not exists tags text[] not null default '{}';
alter table public.places drop constraint if exists places_tags_check;
alter table public.places add constraint places_tags_check check (cardinality(tags) <= 8 and char_length(array_to_string(tags, ',')) <= 200);

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  address text not null default '' check (char_length(address) <= 200),
  category text not null check (category in ('resto','cafe','shop','market','activity','nature','other')),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -360 and 360),
  created_at timestamptz not null default now()
);
create index if not exists wishes_user_idx on public.wishes (user_id, created_at desc);
alter table public.wishes enable row level security;
grant select, insert, delete on public.wishes to authenticated;
drop policy if exists "voir ses envies" on public.wishes;
create policy "voir ses envies" on public.wishes for select to authenticated using (user_id = auth.uid());
drop policy if exists "ajouter ses envies" on public.wishes;
create policy "ajouter ses envies" on public.wishes for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "supprimer ses envies" on public.wishes;
create policy "supprimer ses envies" on public.wishes for delete to authenticated using (user_id = auth.uid());
