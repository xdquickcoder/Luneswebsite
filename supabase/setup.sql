-- Run this in the Supabase SQL editor for the public community wall.
-- New posts are approved automatically and visible to visitors.
create table if not exists public.lune_submissions (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('fanart', 'kindword')),
  name text check (name is null or char_length(name) <= 40),
  message text not null check (char_length(message) between 1 and 500),
  image_url text,
  approved boolean not null default true,
  created_at timestamptz not null default now(),
  constraint fanart_needs_image check (kind <> 'fanart' or image_url is not null)
);
alter table public.lune_submissions enable row level security;
alter table public.lune_submissions alter column approved set default true;
-- Keep this setup script safe to re-run while iterating on the project.
drop policy if exists "Visitors can read approved posts" on public.lune_submissions;
drop policy if exists "Visitors can submit pending posts" on public.lune_submissions;
drop policy if exists "Visitors can submit approved posts" on public.lune_submissions;
create policy "Visitors can read approved posts" on public.lune_submissions for select to anon, authenticated using (approved = true);
create policy "Visitors can submit approved posts" on public.lune_submissions for insert to anon, authenticated with check (approved = true);
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lune-community', 'lune-community', true, 8388608, array['image/jpeg','image/png','image/gif','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 8388608, allowed_mime_types = array['image/jpeg','image/png','image/gif','image/webp'];
drop policy if exists "Visitors can upload community images" on storage.objects;
drop policy if exists "Community images are publicly viewable" on storage.objects;
create policy "Visitors can upload community images" on storage.objects for insert to anon, authenticated with check (bucket_id = 'lune-community');
create policy "Community images are publicly viewable" on storage.objects for select to anon, authenticated using (bucket_id = 'lune-community');
-- New submissions are automatically approved. Existing pending rows remain pending.
