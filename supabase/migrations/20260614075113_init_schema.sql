-- Khidmaty core schema
-- Reference data (categories, wilayas), marketplace data (providers, reviews),
-- and the inbound lead table (quote_requests). Bilingual FR/AR columns mirror
-- the shape of src/data.js so the app can swap hardcoded arrays for queries.

-- ---------------------------------------------------------------------------
-- Reference tables
-- ---------------------------------------------------------------------------

create table public.wilayas (
  id          text primary key,            -- slug, e.g. 'alger'
  name_fr     text not null,
  name_ar     text not null,
  sort_order  int  not null default 0
);

create table public.categories (
  id            text primary key,          -- slug, e.g. 'plomberie'
  icon          text not null,             -- lucide icon name
  color_scheme  text not null default 'green',
  name_fr       text not null,
  name_ar       text not null,
  display_count int  not null default 0,   -- marketing figure shown on the card
  sort_order    int  not null default 0
);

-- ---------------------------------------------------------------------------
-- Marketplace tables
-- ---------------------------------------------------------------------------

create table public.providers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  category_id text not null references public.categories (id),
  wilaya_id   text not null references public.wilayas (id),
  rating      numeric(2,1) not null default 0 check (rating >= 0 and rating <= 5),
  jobs        int  not null default 0,
  years       int  not null default 0,
  verified    boolean not null default false,
  job_fr      text not null,
  job_ar      text not null,
  tags_fr     text[] not null default '{}',
  tags_ar     text[] not null default '{}',
  about_fr    text not null default '',
  about_ar    text not null default '',
  created_at  timestamptz not null default now()
);

create index providers_category_idx on public.providers (category_id);
create index providers_wilaya_idx   on public.providers (wilaya_id);

create table public.reviews (
  id          uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers (id) on delete cascade,
  author_name text not null,
  rating      int  not null check (rating >= 1 and rating <= 5),
  body_fr     text not null,
  body_ar     text not null,
  created_at  timestamptz not null default now()
);

create index reviews_provider_idx on public.reviews (provider_id);

-- ---------------------------------------------------------------------------
-- Leads
-- ---------------------------------------------------------------------------

create table public.quote_requests (
  id            uuid primary key default gen_random_uuid(),
  category_id   text references public.categories (id),
  wilaya_id     text references public.wilayas (id),
  provider_id   uuid references public.providers (id),  -- set when a specific pro is requested
  urgency       text not null default 'qm_urg2',        -- i18n key: qm_urg1..qm_urg4
  customer_name text not null,
  phone         text not null,
  description   text not null,
  status        text not null default 'new' check (status in ('new','contacted','closed')),
  created_at    timestamptz not null default now()
);

create index quote_requests_status_idx   on public.quote_requests (status, created_at desc);
create index quote_requests_provider_idx on public.quote_requests (provider_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
--   Reference + marketplace tables: world-readable (public marketplace), no
--   anonymous writes (seeded/managed by service role for now).
--   quote_requests: anonymous INSERT only (the public lead form); no public
--   read/update/delete -- leads are private to the business (service role).
-- ---------------------------------------------------------------------------

alter table public.wilayas        enable row level security;
alter table public.categories     enable row level security;
alter table public.providers      enable row level security;
alter table public.reviews        enable row level security;
alter table public.quote_requests enable row level security;

create policy "public read wilayas"    on public.wilayas    for select using (true);
create policy "public read categories" on public.categories for select using (true);
create policy "public read providers"  on public.providers  for select using (true);
create policy "public read reviews"    on public.reviews    for select using (true);

-- Anyone (anon key) may submit a quote request, but cannot read any back.
create policy "public submit quote" on public.quote_requests
  for insert with check (true);
