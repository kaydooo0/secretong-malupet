-- ============================================================================
-- Optional Supabase Setup for Global Shared Corkboard Notes & Gallery Drawings
-- Run this once in your Supabase SQL Editor, then paste your Project URL and
-- Anon Key into js/config.js.
-- ============================================================================

create table if not exists public.corkboard_notes (
  id text primary key,
  name text not null,
  sticker text not null default '🍮',
  message text not null,
  date text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_drawings (
  id text primary key,
  src text not null,
  caption text not null,
  date text not null,
  is_pixel boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.corkboard_notes enable row level security;
alter table public.gallery_drawings enable row level security;

create policy "Anyone can read notes"
  on public.corkboard_notes for select using (true);
create policy "Anyone can post notes"
  on public.corkboard_notes for insert with check (true);
create policy "Anyone can delete notes"
  on public.corkboard_notes for delete using (true);

create policy "Anyone can read drawings"
  on public.gallery_drawings for select using (true);
create policy "Anyone can post drawings"
  on public.gallery_drawings for insert with check (true);
create policy "Anyone can delete drawings"
  on public.gallery_drawings for delete using (true);
