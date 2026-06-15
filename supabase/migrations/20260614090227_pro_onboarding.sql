-- Pro onboarding: providers can now be owned by an auth user and carry a
-- moderation status. Public sees only approved profiles; pros manage their own
-- (status/ownership locked away from them by a trigger); admins moderate.

alter table public.providers
  add column owner_id uuid references auth.users (id) on delete set null,
  add column status   text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected'));

-- Existing curated/seeded providers are already live.
update public.providers set status = 'approved' where owner_id is null;

-- One profile per pro account.
create unique index providers_owner_unique on public.providers (owner_id)
  where owner_id is not null;
create index providers_status_idx on public.providers (status);

-- ---- Replace the world-read policy: only approved profiles are public.
drop policy "public read providers" on public.providers;
create policy "public read approved providers" on public.providers
  for select using (status = 'approved');

-- ---- A pro can read their own profile regardless of status.
create policy "pro read own provider" on public.providers
  for select to authenticated using (owner_id = auth.uid());

-- ---- A pro can create their own profile (owned by them, starts pending).
create policy "pro insert own provider" on public.providers
  for insert to authenticated
  with check (owner_id = auth.uid() and status = 'pending');

-- ---- A pro can edit their own profile. The trigger below stops them from
-- changing status or ownership; admins (separate policies) are unaffected.
create policy "pro update own provider" on public.providers
  for update to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create or replace function public.providers_protect_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    new.status := old.status;       -- pros cannot self-approve
    new.owner_id := old.owner_id;   -- nor hand off / steal ownership
  end if;
  return new;
end $$;

create trigger providers_protect_columns_trg
  before update on public.providers
  for each row execute function public.providers_protect_columns();
