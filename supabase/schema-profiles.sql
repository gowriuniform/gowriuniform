-- Gowri Uniforms — Parent profile extensions
-- Run this after schema.sql and schema-auth-rls.sql

-- 1. Expand profiles with more parent fields
alter table public.profiles
  add column if not exists avatar_url text,
  add column if not exists preferred_delivery text default 'home'
    check (preferred_delivery in ('home','school')),
  add column if not exists notify_email boolean default true,
  add column if not exists notify_sms boolean default false,
  add column if not exists updated_at timestamptz default now();

-- 2. Saved addresses for parents
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text,                          -- e.g. Home, Office, Grandparents
  line1 text not null,
  line2 text,
  city text not null,
  state text,
  pin text not null,
  phone text,
  is_default boolean default false,
  created_at timestamptz not null default now()
);

create index if not exists addresses_user_id_idx on public.addresses(user_id);

-- 3. Children (parent-managed; can link to school students)
create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid references public.students(id),  -- optional link to school import
  name text not null,
  gender text check (gender in ('boy','girl','unisex','other')),
  dob date,
  class_name text,
  section text,
  school_name text,
  chest_in numeric,
  waist_in numeric,
  height_cm numeric,
  shirt_size text,
  bottom_size text,
  notes text,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists children_user_id_idx on public.children(user_id);

-- 4. Size history (so we can suggest next year’s size)
create table if not exists public.size_history (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  recorded_at date not null default current_date,
  chest_in numeric,
  waist_in numeric,
  height_cm numeric,
  shirt_size text,
  bottom_size text,
  source text default 'parent' check (source in ('parent','school','gowri')),
  created_at timestamptz not null default now()
);

create index if not exists size_history_child_id_idx on public.size_history(child_id);

-- 5. Link order items to a specific child (in addition to student_id)
alter table public.order_items
  add column if not exists child_id uuid references public.children(id);

-- 6. RLS for new tables
alter table public.addresses enable row level security;
alter table public.children enable row level security;
alter table public.size_history enable row level security;

-- Addresses
create policy "Users manage own addresses"
  on public.addresses for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Children
create policy "Users manage own children"
  on public.children for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Size history (via child ownership)
create policy "Users manage size history of own children"
  on public.size_history for all
  using (
    child_id in (select id from public.children where user_id = auth.uid())
  )
  with check (
    child_id in (select id from public.children where user_id = auth.uid())
  );
