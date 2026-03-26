create extension if not exists pgcrypto;

create table if not exists public.frames (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_path text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.uploads (
  id uuid primary key default gen_random_uuid(),
  frame_id uuid references public.frames(id) on delete set null,
  frame_name text not null,
  original_file_name text,
  original_path text not null,
  composed_path text not null,
  created_at timestamptz not null default now()
);

alter table public.frames enable row level security;
alter table public.uploads enable row level security;

create policy "public can read active frames"
on public.frames
for select
using (is_active = true);

create policy "authenticated can manage frames"
on public.frames
for all
using (auth.role() = 'authenticated')
with check (auth.role() = 'authenticated');

create policy "authenticated can read uploads"
on public.uploads
for select
using (auth.role() = 'authenticated');

insert into storage.buckets (id, name, public)
values
  ('frames', 'frames', true),
  ('uploads-original', 'uploads-original', false),
  ('uploads-composed', 'uploads-composed', false)
on conflict (id) do nothing;

create policy "public can read frame files"
on storage.objects
for select
using (bucket_id = 'frames');

create policy "authenticated can upload frame files"
on storage.objects
for insert
with check (bucket_id = 'frames' and auth.role() = 'authenticated');

create policy "authenticated can update frame files"
on storage.objects
for update
using (bucket_id = 'frames' and auth.role() = 'authenticated');

create policy "authenticated can delete frame files"
on storage.objects
for delete
using (bucket_id = 'frames' and auth.role() = 'authenticated');

create policy "authenticated can read original uploads"
on storage.objects
for select
using (bucket_id = 'uploads-original' and auth.role() = 'authenticated');

create policy "authenticated can read composed uploads"
on storage.objects
for select
using (bucket_id = 'uploads-composed' and auth.role() = 'authenticated');
