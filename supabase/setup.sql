-- Run this entire script in Supabase Dashboard > SQL Editor.
-- 1) Create a Supabase Auth user manually in Authentication > Users > Add user.
-- 2) Copy that user's UUID and replace YOUR_ADMIN_AUTH_USER_UUID below.
-- 3) Never expose a service_role key in browser code.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.client_files (
  id uuid primary key,
  name text not null,
  version text not null,
  file_type text not null check (file_type in ('apk', 'source')),
  description text,
  storage_path text not null unique,
  public_url text not null,
  file_size bigint not null check (file_size >= 0),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.client_files enable row level security;

-- Visitors can view published releases. Only authorized admins can create/delete.
drop policy if exists "Public can read releases" on public.client_files;
create policy "Public can read releases" on public.client_files
for select to anon, authenticated using (true);

drop policy if exists "Admins can insert releases" on public.client_files;
create policy "Admins can insert releases" on public.client_files
for insert to authenticated
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admins can delete releases" on public.client_files;
create policy "Admins can delete releases" on public.client_files
for delete to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admins can read admin list" on public.admin_users;
create policy "Admins can read admin list" on public.admin_users
for select to authenticated
using (user_id = auth.uid());

-- Create public bucket for downloadable releases.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'zen-releases',
  'zen-releases',
  true,
  104857600,
  array['application/vnd.android.package-archive','application/zip','application/octet-stream']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 104857600,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public can download objects from the public bucket. Upload/delete are admin-only.
drop policy if exists "Public can download ZEN releases" on storage.objects;
create policy "Public can download ZEN releases"
on storage.objects for select to anon, authenticated
using (bucket_id = 'zen-releases');

drop policy if exists "Admins can upload ZEN releases" on storage.objects;
create policy "Admins can upload ZEN releases"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'zen-releases'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
);

drop policy if exists "Admins can delete ZEN releases" on storage.objects;
create policy "Admins can delete ZEN releases"
on storage.objects for delete to authenticated
using (
  bucket_id = 'zen-releases'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
);

-- IMPORTANT: run this after creating your Auth user and replace the UUID.
insert into public.admin_users (user_id)
values ('YOUR_ADMIN_AUTH_USER_UUID')
on conflict (user_id) do nothing;
