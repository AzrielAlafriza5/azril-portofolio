-- ============================================================================
-- Supabase Schema, RLS Policies & Storage Bucket for Azril Portfolio
-- Jalankan seluruh skrip ini di: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Tabel konfigurasi profil, CV, dan kontak
create table if not exists public.site_config (
  key text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Tabel proyek portofolio teknologi
create table if not exists public.projects (
  id text primary key,
  number text not null default '01',
  slug text not null,
  title text not null,
  category text not null default 'Web Development',
  year text,
  short_description text not null default '',
  problem_statement text not null default '',
  solution text not null default '',
  contribution text not null default '',
  features jsonb not null default '[]'::jsonb,
  technologies jsonb not null default '[]'::jsonb,
  cover_image text not null default '',
  cover_fit_mode text,
  gallery jsonb not null default '[]'::jsonb,
  document_url text not null default '',
  document_label text not null default 'Lihat Dokumen Asli',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  is_deleted boolean not null default false,
  owner_uid uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Tabel karya kreatif (Creativity Beyond Code)
create table if not exists public.creative_works (
  id text primary key,
  title text not null,
  category text not null,
  year text,
  description text not null default '',
  aspect_class text not null default 'tall',
  cover_image text not null default '',
  images jsonb not null default '[]'::jsonb,
  work_url text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  is_deleted boolean not null default false,
  owner_uid uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Tabel sertifikat prestasi
create table if not exists public.achievements (
  id text primary key,
  images jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  owner_uid uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Tabel fallback media (jika Storage bucket tidak dipakai)
create table if not exists public.portfolio_media (
  id text primary key,
  data_url text not null,
  mime_type text not null default 'image/webp',
  is_public boolean not null default true,
  owner_uid uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Aktifkan Row Level Security (RLS)
alter table public.site_config enable row level security;
alter table public.projects enable row level security;
alter table public.creative_works enable row level security;
alter table public.achievements enable row level security;
alter table public.portfolio_media enable row level security;

-- Helper fungsi cek admin (ganti email jika memakai email admin berbeda)
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
as $$
  select auth.uid() is not null
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'azrilalafriza5@gmail.com';
$$;

-- Policy: site_config
drop policy if exists "Public can read site_config" on public.site_config;
create policy "Public can read site_config"
  on public.site_config for select
  using (true);

drop policy if exists "Admin can manage site_config" on public.site_config;
create policy "Admin can manage site_config"
  on public.site_config for all
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- Policy: projects
drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  using (is_published = true or public.is_portfolio_admin());

drop policy if exists "Admin can manage projects" on public.projects;
create policy "Admin can manage projects"
  on public.projects for all
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- Policy: creative_works
drop policy if exists "Public can read published creative_works" on public.creative_works;
create policy "Public can read published creative_works"
  on public.creative_works for select
  using (is_published = true or public.is_portfolio_admin());

drop policy if exists "Admin can manage creative_works" on public.creative_works;
create policy "Admin can manage creative_works"
  on public.creative_works for all
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- Policy: achievements
drop policy if exists "Public can read published achievements" on public.achievements;
create policy "Public can read published achievements"
  on public.achievements for select
  using (is_published = true or public.is_portfolio_admin());

drop policy if exists "Admin can manage achievements" on public.achievements;
create policy "Admin can manage achievements"
  on public.achievements for all
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- Policy: portfolio_media
drop policy if exists "Public can read public portfolio_media" on public.portfolio_media;
create policy "Public can read public portfolio_media"
  on public.portfolio_media for select
  using (is_public = true or public.is_portfolio_admin());

drop policy if exists "Admin can manage portfolio_media" on public.portfolio_media;
create policy "Admin can manage portfolio_media"
  on public.portfolio_media for all
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- Storage Bucket untuk foto & dokumentasi (publik read, admin write)
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view portfolio-media" on storage.objects;
create policy "Public can view portfolio-media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admin can upload portfolio-media" on storage.objects;
create policy "Admin can upload portfolio-media"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

drop policy if exists "Admin can update portfolio-media" on storage.objects;
create policy "Admin can update portfolio-media"
  on storage.objects for update
  using (bucket_id = 'portfolio-media' and public.is_portfolio_admin())
  with check (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

drop policy if exists "Admin can delete portfolio-media" on storage.objects;
create policy "Admin can delete portfolio-media"
  on storage.objects for delete
  using (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

-- Aktifkan Supabase Realtime (opsional, agar perubahan langsung sinkron antar tab)
do $$
begin
  alter publication supabase_realtime add table public.site_config;
exception when others then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.projects;
exception when others then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.creative_works;
exception when others then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.achievements;
exception when others then null;
end $$;
