-- Renown Building Designs — Supabase PostgreSQL Schema
-- Run this script once in your Supabase SQL Editor to create all tables.

create table if not exists public.portal_settings (
  id text primary key,
  login_slug text not null unique,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  id text primary key,
  username text not null unique,
  full_name text not null default '',
  email text not null default '',
  role text not null default 'admin',
  active boolean not null default true,
  password_hash text not null,
  password_salt text not null,
  recovery_code_hash text not null,
  recovery_code_salt text not null,
  token_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login_at timestamptz
);

alter table public.admin_users add column if not exists full_name text not null default '';
alter table public.admin_users add column if not exists email text not null default '';
alter table public.admin_users add column if not exists active boolean not null default true;

create table if not exists public.admin_access_control (
  id text primary key,
  page_access jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.admin_access_control enable row level security;

create table if not exists public.admin_login_logs (
  id text primary key,
  username text not null,
  success boolean not null default false,
  timestamp timestamptz not null default now()
);

create table if not exists public.gallery_categories (
  id text primary key,
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id text primary key,
  headline text not null,
  description text not null,
  year text not null,
  category text not null,
  image_url text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id text primary key,
  rating integer not null check (rating >= 1 and rating <= 5),
  description text not null,
  name text not null,
  company text,
  image_url text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_enquiries (
  id text primary key,
  full_name text not null,
  email text not null,
  phone text not null,
  project_type text not null,
  site_location text not null,
  budget_range text not null,
  project_stage text not null,
  message text,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (server-side service role accesses these securely)
alter table public.portal_settings enable row level security;
alter table public.admin_users enable row level security;
alter table public.admin_login_logs enable row level security;
alter table public.gallery_categories enable row level security;
alter table public.gallery_items enable row level security;
alter table public.testimonials enable row level security;
alter table public.contact_enquiries enable row level security;

-- Allow public read access only to public showcase tables if queried directly
drop policy if exists "Public read gallery categories" on public.gallery_categories;
create policy "Public read gallery categories"
  on public.gallery_categories for select using (true);

drop policy if exists "Public read gallery items" on public.gallery_items;
create policy "Public read gallery items"
  on public.gallery_items for select using (true);

drop policy if exists "Public read testimonials" on public.testimonials;
create policy "Public read testimonials"
  on public.testimonials for select using (true);

create table if not exists public.project_categories (
  id text primary key,
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key,
  slug text not null unique,
  title text not null,
  project_code text not null,
  category text not null,
  description text not null,
  images jsonb not null default '[]'::jsonb,
  floor_plan_images jsonb not null default '[]'::jsonb,
  lot_size text not null default '',
  front_width text not null default '',
  length text not null default '',
  floor_levels text not null default 'Ground Floor',
  house_area text not null default '',
  bedrooms integer not null default 0,
  bathrooms integer not null default 0,
  living_areas integer not null default 0,
  carport integer not null default 0,
  year_built text not null default '',
  created_at timestamptz not null default now()
);

alter table public.project_categories enable row level security;
alter table public.projects enable row level security;

drop policy if exists "Public read project categories" on public.project_categories;
create policy "Public read project categories"
  on public.project_categories for select using (true);

drop policy if exists "Public read projects" on public.projects;
create policy "Public read projects"
  on public.projects for select using (true);

insert into public.project_categories (id, name) values
  ('pcat-double-storey', 'Double Storey'),
  ('pcat-single-storey', 'Single Storey'),
  ('pcat-custom-homes', 'Custom Homes'),
  ('pcat-renovations', 'Renovations & Extensions'),
  ('pcat-commercial', 'Commercial')
on conflict (name) do nothing;

create table if not exists public.enquiry_settings (
  id text primary key,
  admin_notification_email text not null,
  auto_reply_enabled boolean not null default true,
  greeting_subject text not null,
  greeting_message text not null,
  updated_at timestamptz not null default now()
);

alter table public.enquiry_settings enable row level security;

create table if not exists public.site_settings (
  id text primary key,
  site_name text not null default 'Renown Building Designs',
  logo_url text not null default '/assets/aistudio/Renown_Logo_jpg_0d1a972b.jpg',
  site_icon_url text not null default '/assets/aistudio/Renown_Logo_jpg_0d1a972b.jpg',
  favicon_url text not null default '/assets/aistudio/Renown_Logo_jpg_0d1a972b.jpg',
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Public read site settings" on public.site_settings;
create policy "Public read site settings"
  on public.site_settings for select using (true);
