-- Mise à jour 1 : profils privés. À exécuter une fois dans Supabase (SQL Editor), même si la base existe déjà.
alter table public.profiles add column if not exists is_private boolean not null default false;
grant update (is_private) on public.profiles to authenticated;

drop policy if exists "lire les lieux publics ou les siens" on public.places;
create policy "lire les lieux publics ou les siens" on public.places for select using (
  user_id = auth.uid()
  or (is_public and not exists (select 1 from public.profiles p where p.id = places.user_id and p.is_private))
);

drop policy if exists "voir ses fichiers ou ceux des lieux publics" on storage.objects;
create policy "voir ses fichiers ou ceux des lieux publics" on storage.objects for select using (
  (bucket_id in ('media','avatars') and (storage.foldername(name))[1] = auth.uid()::text)
  or (bucket_id = 'media' and exists (
    select 1 from public.places pl join public.profiles pr on pr.id = pl.user_id
    where pl.media_path = storage.objects.name and pl.is_public and not pr.is_private))
);
