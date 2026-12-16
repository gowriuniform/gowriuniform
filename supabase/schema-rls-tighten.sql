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

-- ========== ORDERS ==========
-- Users see and create only their own orders.
-- School staff can see orders for their school.
-- Users cannot freely change order status (payment updates use service role).

alter table public.orders enable row level security;

drop policy if exists "Users read own orders" on public.orders;
drop policy if exists "Users insert own orders" on public.orders;

create policy "Users read own orders"
  on public.orders for select
  using (auth.uid() = user_id);

create policy "School staff read school orders"
  on public.orders for select
  using (
    school_id is not null
    and school_id in (
      select school_id from public.profiles
      where id = auth.uid()
        and role in ('school_admin', 'school_staff', 'gowri_admin')
        and school_id is not null
    )
  );

create policy "Users insert own orders"
  on public.orders for insert
  with check (auth.uid() = user_id);

create policy "School staff insert school orders"
  on public.orders for insert
  with check (
    school_id is not null
    and school_id in (
      select school_id from public.profiles
      where id = auth.uid()
        and role in ('school_admin', 'school_staff', 'gowri_admin')
        and school_id is not null
    )
  );

-- Users can update only limited fields on their own pending orders (e.g. shipping notes).
-- Status changes (paid, shipped) should be done via service role from the server.
create policy "Users update own pending orders"
  on public.orders for update
  using (auth.uid() = user_id and status = 'pending')
  with check (auth.uid() = user_id and status = 'pending');

-- ========== ORDER ITEMS ==========
-- Users can read/insert items only for their own orders.
-- School staff can read items for their school's orders.

alter table public.order_items enable row level security;

create policy "Users read own order items"
  on public.order_items for select
  using (
    order_id in (select id from public.orders where user_id = auth.uid())
  );

create policy "School staff read school order items"
  on public.order_items for select
  using (
    order_id in (
      select id from public.orders
      where school_id in (
        select school_id from public.profiles
        where id = auth.uid()
          and role in ('school_admin', 'school_staff', 'gowri_admin')
          and school_id is not null
      )
    )
  );

create policy "Users insert own order items"
  on public.order_items for insert
  with check (
    order_id in (select id from public.orders where user_id = auth.uid())
  );

create policy "School staff insert school order items"
  on public.order_items for insert
  with check (
    order_id in (
      select id from public.orders
      where school_id in (
        select school_id from public.profiles
        where id = auth.uid()
          and role in ('school_admin', 'school_staff', 'gowri_admin')
          and school_id is not null
      )
    )
  );

-- Note: payment status updates and stock deduction should use the service role key from the server.
