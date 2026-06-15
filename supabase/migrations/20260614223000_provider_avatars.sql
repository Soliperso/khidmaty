-- Provider avatars: a mandatory profile picture for pro listings.
-- Adds an avatar_url column and a public storage bucket. Pros upload to a
-- folder keyed by their auth uid; everyone can read (public bucket), and each
-- pro can only write/replace/delete files under their own folder.
--
-- The column stays nullable at the DB level: the "mandatory" rule is enforced
-- in the pro profile form so the existing curated/seeded providers (which have
-- no uploaded photo) remain valid.

alter table public.providers
  add column avatar_url text;

-- Public bucket so approved provider photos render on the marketing site.
insert into storage.buckets (id, name, public)
values ('provider-avatars', 'provider-avatars', true)
on conflict (id) do nothing;

-- Anyone can view avatars.
create policy "public read provider avatars"
  on storage.objects for select
  using (bucket_id = 'provider-avatars');

-- A pro can upload/replace/delete only files under their own uid folder:
--   provider-avatars/<auth.uid()>/<filename>
create policy "pro upload own avatar"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'provider-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "pro update own avatar"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'provider-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'provider-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "pro delete own avatar"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'provider-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
