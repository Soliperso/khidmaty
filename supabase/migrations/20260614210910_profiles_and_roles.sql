-- Role-based accounts. Every auth user gets a profile row with a role.
-- Roles: 'customer' (default), 'provider', 'admin'. Admin is never granted via
-- self-signup — it stays driven by public.admins / is_admin(); profiles.role is
-- kept in sync for the admin so the UI can route on a single source.

create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  role       text not null default 'customer' check (role in ('customer', 'provider', 'admin')),
  full_name  text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "read own profile" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "admin read profiles" on public.profiles
  for select to authenticated using (public.is_admin());
create policy "update own profile" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Lock the role column away from self-service updates (only admins change roles).
create or replace function public.profiles_protect_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end $$;
create trigger profiles_protect_role_trg
  before update on public.profiles
  for each row execute function public.profiles_protect_role();
revoke execute on function public.profiles_protect_role() from public;

-- Auto-create a profile when a user signs up. Role comes from signup metadata
-- (customer/provider only); anything else (incl. 'admin') falls back to customer.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  r text := coalesce(new.raw_user_meta_data->>'role', 'customer');
begin
  if r not in ('customer', 'provider') then
    r := 'customer';
  end if;
  insert into public.profiles (id, role, full_name)
  values (new.id, r, nullif(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
revoke execute on function public.handle_new_user() from public;

-- Backfill existing users: admins -> 'admin', a provider owner -> 'provider',
-- everyone else -> 'customer'.
insert into public.profiles (id, role)
select u.id,
  case
    when a.user_id is not null then 'admin'
    when exists (select 1 from public.providers p where p.owner_id = u.id) then 'provider'
    else 'customer'
  end
from auth.users u
left join public.admins a on a.user_id = u.id
on conflict (id) do nothing;
