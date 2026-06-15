-- Admin role + policies.
-- An admin is any auth user whose id is present in public.admins. The
-- is_admin() helper is SECURITY DEFINER so it can read public.admins
-- regardless of that table's own RLS. Admin policies layer on top of the
-- existing public policies: the public still gets read-only marketplace
-- access and insert-only quote submission; admins additionally get full
-- read/manage of leads and providers.

create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
-- No public policies on admins: it is reached only through is_admin() (definer).

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---- quote_requests: admins can read / update status / delete
create policy "admin read quotes" on public.quote_requests
  for select to authenticated using (public.is_admin());
create policy "admin update quotes" on public.quote_requests
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete quotes" on public.quote_requests
  for delete to authenticated using (public.is_admin());

-- ---- providers: admins can insert / update / delete (manage the marketplace)
create policy "admin insert providers" on public.providers
  for insert to authenticated with check (public.is_admin());
create policy "admin update providers" on public.providers
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete providers" on public.providers
  for delete to authenticated using (public.is_admin());

-- ---- reviews: admins can manage
create policy "admin insert reviews" on public.reviews
  for insert to authenticated with check (public.is_admin());
create policy "admin update reviews" on public.reviews
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete reviews" on public.reviews
  for delete to authenticated using (public.is_admin());
