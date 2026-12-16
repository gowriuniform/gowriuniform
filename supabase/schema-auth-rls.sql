-- Run after schema.sql — allows school staff to manage their students

create policy "School staff read own school"
  on public.schools for select
  using (
    id in (
      select school_id from public.profiles
      where id = auth.uid() and school_id is not null
    )
  );

create policy "School staff update own school"
  on public.schools for update
  using (
    id in (
      select school_id from public.profiles
      where id = auth.uid()
        and role in ('school_admin', 'school_staff', 'gowri_admin')
    )
  );

create policy "School staff read students"
  on public.students for select
  using (
    school_id in (
      select school_id from public.profiles
      where id = auth.uid() and school_id is not null
    )
  );

create policy "School staff insert students"
  on public.students for insert
  with check (
    school_id in (
      select school_id from public.profiles
      where id = auth.uid()
        and role in ('school_admin', 'school_staff', 'gowri_admin')
    )
  );

create policy "School staff update students"
  on public.students for update
  using (
    school_id in (
      select school_id from public.profiles
      where id = auth.uid()
        and role in ('school_admin', 'school_staff', 'gowri_admin')
    )
  );

create policy "Users insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);
