-- Repère : à exécuter une seule fois dans Supabase (SQL Editor).
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9_]{3,20}$'),
  name text not null check (char_length(name) between 1 and 30),
  bio text not null default '' check (char_length(bio) <= 150),
  is_private boolean not null default false,
  avatar_path text check (avatar_path is null or starts_with(avatar_path, id::text || '/')),
  created_at timestamptz not null default now()
);

create table public.places (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  address text not null default '' check (char_length(address) <= 200),
  category text not null check (category in ('resto','cafe','shop','market','activity','nature','other')),
  note text not null default '' check (char_length(note) <= 1000),
  rating int not null default 0 check (rating between 0 and 5),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -360 and 360),
  is_public boolean not null default false,
  media_path text,
  media_type text check (media_type in ('image','video')),
  created_at timestamptz not null default now(),
  check (media_path is null or starts_with(media_path, user_id::text || '/'))
);
create index on public.places (user_id, created_at desc);

create table public.reports (
  place_id uuid not null references public.places on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (place_id, user_id)
);

alter table public.profiles enable row level security;
alter table public.places enable row level security;
alter table public.reports enable row level security;

grant select on public.profiles, public.places to anon, authenticated;
grant update (handle, name, bio, avatar_path, is_private) on public.profiles to authenticated;
grant insert, update, delete on public.places to authenticated;
grant insert on public.reports to authenticated;

create policy "profils visibles" on public.profiles for select using (true);
create policy "modifier son profil" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "lire les lieux publics ou les siens" on public.places for select using (
  user_id = auth.uid()
  or (is_public and not exists (select 1 from public.profiles p where p.id = places.user_id and p.is_private))
);
create policy "ajouter les siens" on public.places for insert with check (user_id = auth.uid());
create policy "modifier les siens" on public.places for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "supprimer les siens" on public.places for delete using (user_id = auth.uid());
create policy "signaler" on public.reports for insert with check (user_id = auth.uid());

-- Un profil est créé automatiquement à chaque inscription (e-mail, Google, Twitch, Apple).
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
declare h text := lower(coalesce(new.raw_user_meta_data->>'handle', ''));
begin
  if h !~ '^[a-z0-9_]{3,20}$' or exists (select 1 from public.profiles where handle = h) then
    h := 'user_' || substr(replace(new.id::text, '-', ''), 1, 12);
  end if;
  insert into public.profiles (id, handle, name) values (new.id, h,
    left(coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), nullif(new.raw_user_meta_data->>'name', ''), h), 30));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create function public.delete_account() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media', 'media', false, 52428800, array['image/*','video/*']),
  ('avatars', 'avatars', true, 2097152, array['image/*']);

create policy "envoyer dans son dossier" on storage.objects for insert to authenticated
  with check (bucket_id in ('media','avatars') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "supprimer ses fichiers" on storage.objects for delete to authenticated
  using (bucket_id in ('media','avatars') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "voir ses fichiers ou ceux des lieux publics" on storage.objects for select using (
  (bucket_id in ('media','avatars') and (storage.foldername(name))[1] = auth.uid()::text)
  or (bucket_id = 'media' and exists (select 1 from public.places pl join public.profiles pr on pr.id = pl.user_id where pl.media_path = storage.objects.name and pl.is_public and not pr.is_private))
);


-- Mise à jour 4 (étiquettes, envies, corbeille, brouillons, voyage)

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
