-- Mise à jour 4 = mises à jour 1 + 2 + 3 réunies. À exécuter UNE fois dans Supabase (SQL Editor > Run).
-- Sans danger si vous l'exécutez plusieurs fois, ou si vous aviez déjà fait une partie des anciennes.

-- (1) Profils privés
alter table public.profiles add column if not exists is_private boolean not null default false;
grant update (is_private) on public.profiles to authenticated;

-- (2) Étiquettes personnalisées + « Envie d'y aller »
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

-- (3) Corbeille (30 jours), brouillons, ordre et date du voyage
alter table public.places add column if not exists deleted_at timestamptz;
alter table public.places add column if not exists draft boolean not null default false;
alter table public.places add column if not exists trip_order int;
alter table public.places add column if not exists visited_at date;

-- Les autres ne voient que les lieux publics, terminés, non supprimés, d'un profil non privé.
drop policy if exists "lire les lieux publics ou les siens" on public.places;
create policy "lire les lieux publics ou les siens" on public.places for select using (
  user_id = auth.uid()
  or (is_public and not draft and deleted_at is null
      and not exists (select 1 from public.profiles p where p.id = places.user_id and p.is_private))
);

drop policy if exists "voir ses fichiers ou ceux des lieux publics" on storage.objects;
create policy "voir ses fichiers ou ceux des lieux publics" on storage.objects for select using (
  (bucket_id in ('media','avatars') and (storage.foldername(name))[1] = auth.uid()::text)
  or (bucket_id = 'media' and exists (
    select 1 from public.places pl join public.profiles pr on pr.id = pl.user_id
    where pl.media_path = storage.objects.name and pl.is_public and not pl.draft and pl.deleted_at is null and not pr.is_private))
);
