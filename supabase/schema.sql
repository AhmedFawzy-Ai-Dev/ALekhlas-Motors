-- Alekhlas Motors — Supabase schema.
-- Run this once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- Tables have RLS enabled with NO public policies, so only the server
-- (service_role / secret key) can read or write them. The public site reads
-- the catalogue through the server, never directly from the browser.

-- 1) Content overrides: a single JSONB document (same shape the app already
--    stored in .data/content.json). One row, id = 1.
create table if not exists public.content_overrides (
  id         int primary key default 1,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint content_overrides_single_row check (id = 1)
);
insert into public.content_overrides (id, data)
values (1, '{}'::jsonb)
on conflict (id) do nothing;

alter table public.content_overrides enable row level security;

-- 2) Customer inquiries (leads). id is the app's own "inq_..." id (text) so the
--    database and the local-file fallback share one id scheme.
create table if not exists public.inquiries (
  id         text primary key,
  created_at timestamptz not null default now(),
  tab        text,
  name       text,
  phone      text,
  model      text,
  branch     text,
  message    text,
  status     text not null default 'new'
);
create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);

alter table public.inquiries enable row level security;

-- 2b) Grant table access to the API roles (the server's secret key uses
--     service_role). RLS stays on, so anon/authenticated are still blocked by
--     having no policies; service_role bypasses RLS.
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;

-- 2c) Key/value store for small mutable JSON docs (the media indexes:
--     media_uploads_index + media_models_index). In Postgres, not Storage,
--     because Storage reads are CDN-cached and would serve a stale index.
create table if not exists public.app_kv (
  key        text primary key,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.app_kv enable row level security;
grant all privileges on public.app_kv to anon, authenticated, service_role;

-- 3) Storage bucket for authentic product media (GLB models + photos).
--    (The server also creates this automatically on first upload; this is a
--     safe no-op if it already exists.)
insert into storage.buckets (id, name, public)
values ('product-media', 'product-media', true)
on conflict (id) do nothing;
