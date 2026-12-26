-- ============================================================================
-- Metro El Faisal — H-02 remediation
-- Migration 0018: admin-only INSERT policy on store_settings
--
-- The application saves store settings via the authenticated SSR client using
-- `.upsert({ key, value, updated_at }, { onConflict: "key" })`
-- (app/admin/settings/actions.ts -> adminUpdateSetting), after authorizeAdmin()
-- gates the operation on the admin_users allow-list.
--
-- PostgreSQL executes that upsert as `INSERT ... ON CONFLICT (key) DO UPDATE`.
-- A save that hits an EXISTING key resolves to the UPDATE arm, authorized by
-- `admin_settings_update`, and works today because every application key is
-- seeded by migration 0003. A save for a NEW (previously nonexistent) key
-- performs a real INSERT; no INSERT policy existed, so that path was denied.
-- This is a LATENT limitation, not a live outage. This migration closes it.
--
-- Authorization model preserved: admin allow-list via
--   EXISTS (admin_users.id = auth.uid())
-- The policy is scoped to `authenticated` (NOT PUBLIC), so:
--   * anonymous (anon)          -> excluded by role scoping        -> denied
--   * authenticated non-admin   -> no admin_users row              -> denied
--   * authenticated admin       -> admin_users row matches         -> allowed
--
-- Only the INSERT policy is added. The SELECT/UPDATE policies are
-- intentionally untouched (their PUBLIC role targeting belongs to M-07,
-- out of scope for this phase). Idempotent: drops the policy first.
-- ============================================================================

drop policy if exists store_settings_admin_insert on public.store_settings;

create policy store_settings_admin_insert on public.store_settings
    for insert
    to authenticated
    with check (
        exists (
            select 1
            from public.admin_users
            where admin_users.id = auth.uid()
        )
    );
