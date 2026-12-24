-- ============================================================================
-- Metro El Faisal — Phase 3A (owner authentication)
-- Migration 0008: admin_users authorization table
--
-- This table is the allow-list of authorized administrators. An authenticated
-- Supabase Auth user may act as an admin ONLY when a row with
--   id = auth.uid()
-- exists in this table. Every admin-gated operation (layout check, product
-- reads/writes, storage uploads) evaluates this predicate on the server; the
-- browser never trusts a client-submitted flag.
--
-- Authorization is granted by inserting a row for the owner's Auth user.
-- Passwords are provisioned directly in the Supabase Auth dashboard (or via
-- the owner's own sign-in flow) and are NEVER stored in this table, source
-- code, migrations, environment files, or logs.
--
-- Note: this file mirrors a table that was already created on the live
-- database during Phase 3A; it is committed here so the repository history
-- matches the deployed schema.
-- ============================================================================

create table if not exists public.admin_users (
  id uuid primary key,
  email text not null unique,
  created_at timestamptz default now()
);

alter table public.admin_users enable row level security;

-- An admin may read their own row (used by the admin layout / actions to
-- verify authorization). No cross-user read.
create policy admin_users_read_admin
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = id);
