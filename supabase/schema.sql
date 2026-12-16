-- Gowri Uniforms — run this in Supabase SQL Editor (Dashboard → SQL → New query)

-- Schools (B2B profiles)
create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_name text,
  board text check (board in ('CBSE','ICSE','State','Other')),
  address text,
  city text,
  state text,
  pin text,
  contact_name text,
  contact_phone text,
  contact_email text,
  gstin text,
  logo_url text,
  primary_color text,
  secondary_color text,
  uniform_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Students imported by schools (CSV)
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  admission_no text,
  name text not null,
  class_name text,
  section text,
  gender text check (gender in ('boy','girl','unisex','other')),
  dob date,
  chest_in numeric,
  waist_in numeric,
  height_cm numeric,
  shirt_size text,
  bottom_size text,
  parent_name text,
  parent_phone text,
  parent_email text,
  home_address text,
  city text,
  pin text,
  house text,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists students_school_id_idx on public.students(school_id);
create unique index if not exists students_school_admission_uidx
  on public.students(school_id, admission_no) where admission_no is not null;

-- Parent / staff profiles (linked to Supabase Auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'parent' check (role in ('parent','school_admin','school_staff','gowri_admin')),
  school_id uuid references public.schools(id),
  created_at timestamptz not null default now()
);

-- Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  school_id uuid references public.schools(id),
  status text not null default 'pending'
    check (status in ('pending','paid','packed','shipped','delivered','cancelled')),
  total_inr integer not null default 0,
  delivery_mode text check (delivery_mode in ('home','school')),
  shipping_address text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  size text,
  qty integer not null default 1,
  unit_price_inr integer not null,
  student_id uuid references public.students(id)
);

-- Basic RLS (tighten later)
alter table public.schools enable row level security;
alter table public.students enable row level security;
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Public read for school directory (optional; restrict if needed)
create policy "Public can read schools"
  on public.schools for select
  using (true);

-- Profiles: users read/update themselves
create policy "Users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Orders: users see their own
create policy "Users read own orders"
  on public.orders for select
  using (auth.uid() = user_id);

create policy "Users insert own orders"
  on public.orders for insert
  with check (auth.uid() = user_id);
