-- ============================================================================
-- Metro El Faisal — Phase 3C (product management)
-- Migration 0012: Admin catalog write policies
--
-- The Phase 3C admin dashboard talks to Supabase with the PUBLISHABLE key
-- using the owner's authenticated session (the service-role key is NOT
-- available in the browser and is not required here). RLS therefore must
-- grant an authenticated user access to the catalog ONLY when they are in
-- the admin_users allow-list (id = auth.uid()).
--
-- Design notes (Supabase RLS rules):
--   * UPDATE requires a SELECT policy first, so both are created.
--   * UPDATE carries both USING and WITH CHECK so a row cannot be reassigned
--     outside the admin's allowed scope.
--   * `auth.role()` is avoided (deprecated / unsafe with anonymous sign-in);
--     target roles are declared on the policy with `to authenticated`.
--   * Categories: the public policy only reads is_active rows; admins need
--     to read and edit all categories, so a dedicated admin policy exists.
--   * admin_users keeps only its original self-read policy
--     (admin_users_read_admin, auth.uid() = id). No admin may read other
--     admins' rows; no cross-user write self-service is granted. Adding a
--     new admin is a manual owner operation (insert a row via SQL/Dashboard)
--     so the allow-list can never be self-promoted by the UI.
--
-- These policies are narrow: a non-admin authenticated user (a normal
-- customer who signed up) matches NO admin_users row and gets zero access
-- to products or categories. anon gets none either.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- products: admin read / insert / update / delete
-- ----------------------------------------------------------------------------
create policy admin_products_read on public.products
  for select
  to authenticated
  using (exists (select 1 from public.admin_users a where a.id = auth.uid()));

create policy admin_products_insert on public.products
  for insert
  to authenticated
  with check (exists (select 1 from public.admin_users a where a.id = auth.uid()));

create policy admin_products_update on public.products
  for update
  to authenticated
  using (exists (select 1 from public.admin_users a where a.id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.id = auth.uid()));

create policy admin_products_delete on public.products
  for delete
  to authenticated
  using (exists (select 1 from public.admin_users a where a.id = auth.uid()));

-- ----------------------------------------------------------------------------
-- categories: admin read / update (all rows, not just active)
-- ----------------------------------------------------------------------------
create policy admin_categories_read on public.categories
  for select
  to authenticated
  using (exists (select 1 from public.admin_users a where a.id = auth.uid()));

create policy admin_categories_update on public.categories
  for update
  to authenticated
  using (exists (select 1 from public.admin_users a where a.id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.id = auth.uid()));

-- ----------------------------------------------------------------------------
-- admin_users: no new policies in this migration.
-- The existing `admin_users_read_admin` (auth.uid() = id) already lets each
-- admin verify their own membership; that is the only access the admin UI
-- needs. A broader select/insert/delete would let any signed-in user read
-- the allow-list or self-promote, so it is intentionally NOT created.
-- ============================================================================
