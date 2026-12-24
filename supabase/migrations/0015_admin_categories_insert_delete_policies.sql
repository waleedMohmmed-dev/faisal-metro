-- ============================================================================
-- Metro El Faisal — Phase 3D (category management)
-- Migration 0015: Admin category insert & delete policies
--
-- Migration 0012 added SELECT and UPDATE policies for admins on `categories`.
-- Phase 3D adds full category management (create and safe delete), so
-- narrow INSERT and DELETE policies gated on `admin_users` are added here.
-- ============================================================================

create policy admin_categories_insert on public.categories
  for insert
  to authenticated
  with check (exists (select 1 from public.admin_users a where a.id = auth.uid()));

create policy admin_categories_delete on public.categories
  for delete
  to authenticated
  using (exists (select 1 from public.admin_users a where a.id = auth.uid()));
