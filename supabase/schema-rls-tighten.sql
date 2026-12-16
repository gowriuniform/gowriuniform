-- Tighten RLS for Gowri Uniforms
-- Run this in Supabase SQL Editor after the earlier schema files.
-- Safe to re-run (drops existing policies first).

-- ========== PROFILES ==========
-- Users can read and update only their own row.
-- They cannot change their own role or school_id (prevents privilege escalation).

alter table public.profiles enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists "Users insert own profile" on public.profiles;

create policy "Users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and school_id is not distinct from (select p.school_id from public.profiles p where p.id = auth.uid())
  );

create policy "Users insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'parent');

-- ========== CHILDREN ==========
-- Parents manage only their own children. No one else can see them.

alter table public.children enable row level security;

drop policy if exists "Users manage own children" on public.children;

create policy "Parents manage own children"
  on public.children for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ========== STUDENTS ==========
-- School staff of that school can read/write. Parents cannot see the full student list.

alter table public.students enable row level security;

drop policy if exists "School staff read students" on public.students;
drop policy if exists "School staff insert students" on public.students;
drop policy if exists "School staff update students" on public.students;

create policy "School staff read own students"
  on public.students for select
  using (
    school_id in (
      select school_id from public.profiles
      where id = auth.uid()
        and role in ('school_admin', 'school_staff', 'gowri_admin')
        and school_id is not null
    )
  );

create policy "School staff insert own students"
  on public.students for insert
  with check (
    school_id in (
      select school_id from public.profiles
      where id = auth.uid()
        and role in ('school_admin', 'school_staff', 'gowri_admin')
        and school_id is not null
    )
  );

create policy "School staff update own students"
  on public.students for update
  using (
    school_id in (
      select school_id from public.profiles
      where id = auth.uid()
        and role in ('school_admin', 'school_staff', 'gowri_admin')
        and school_id is not null
    )
  );

-- ========== INVENTORY ==========
-- Anyone can read stock (so product pages work).
-- Only gowri_admin can change stock or view movement logs.

alter table public.inventory enable row level security;
alter table public.inventory_movements enable row level security;

drop policy if exists "inventory readable" on public.inventory;
drop policy if exists "inventory admin write" on public.inventory;
drop policy if exists "movements readable" on public.inventory_movements;
drop policy if exists "movements admin write" on public.inventory_movements;

create policy "Public read inventory"
  on public.inventory for select
  using (true);

create policy "Gowri admin manage inventory"
  on public.inventory for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'gowri_admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'gowri_admin'
    )
  );

create policy "Gowri admin read movements"
  on public.inventory_movements for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'gowri_admin'
    )
  );

create policy "Gowri admin insert movements"
  on public.inventory_movements for insert
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'gowri_admin'
    )
  );

-- Note: deduct_stock() runs as the table owner / security definer if you mark it so.
-- For payment deduction, prefer calling it with the service role from the server.
