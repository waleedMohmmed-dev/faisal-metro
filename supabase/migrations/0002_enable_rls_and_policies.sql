-- ============================================================================
-- Metro El Faisal — Phase 2B
-- Migration 0002: Row Level Security (RLS) and access policies
--
-- Access model (intended):
--   * The storefront browser only ever holds the PUBLISHABLE / ANON key.
--     With that key a visitor can READ:
--       - active categories
--       - available products (in active categories)
--       - a small whitelist of public store_settings rows
--     and can do NOTHING else: no writes anywhere, no orders, no items.
--   * The service-role key (server-side only, in Vercel env vars) bypasses
--     RLS and is used by the future order-creation API and admin dashboard.
--     It is NEVER shipped to the browser and is NEVER committed to the repo.
--   * Orders and order items have NO policies for anon/authenticated →
--     they are invisible to anyone except the service-role key.
-- ============================================================================

alter table public.categories   enable row level security;
alter table public.products      enable row level security;
alter table public.orders        enable row level security;
alter table public.order_items   enable row level security;
alter table public.store_settings enable row level security;

-- ----------------------------------------------------------------------------
-- categories: public read of active rows only
-- ----------------------------------------------------------------------------
create policy categories_public_read
  on public.categories
  for select
  to anon, authenticated
  using (is_active = true);
  -- No insert/update/delete policy: anon cannot write categories.

-- ----------------------------------------------------------------------------
-- products: public read of available products inside active categories only
-- ----------------------------------------------------------------------------
create policy products_public_read
  on public.products
  for select
  to anon, authenticated
  using (
    is_available = true
    and exists (
      select 1
      from public.categories c
      where c.id = category_id
        and c.is_active = true
    )
  );
  -- No write policies: catalog writes are owner-only (future dashboard/API
  -- via service-role key), so no anon/authenticated write policy exists.

-- ----------------------------------------------------------------------------
-- store_settings: public read of an explicit whitelist of keys only
-- ----------------------------------------------------------------------------
-- The whitelist mirrors the public configuration the storefront may show:
-- contact and delivery INFORMATION. No price, fee, or order data lives here.
create policy store_settings_public_read
  on public.store_settings
  for select
  to anon, authenticated
  using (
    key in (
      'store_address',
      'whatsapp_numbers',
      'whatsapp_group_url',
      'facebook_url',
      'landline',
      'working_hours',
      'delivery_messages'
    )
  );

-- ----------------------------------------------------------------------------
-- orders + order_items: NO public policy (deny by default)
-- ----------------------------------------------------------------------------
-- RLS is enabled on both tables and no SELECT/INSERT/UPDATE/DELETE policy
-- exists for anon or authenticated, so any request without the service-role
-- key receives 0 rows / permission denied. This is the intended state:
-- customer order records are private until the owner dashboard (Phase 3)
-- adds an authenticated owner role with its own narrowly-scoped policies.
-- (Nothing to create here on purpose.)

-- ----------------------------------------------------------------------------
-- Notes for Phase 3 (owner authentication)
-- ----------------------------------------------------------------------------
-- When owner auth is added:
--   1. Add Supabase Auth for the owner identity (email/password or Google).
--   2. Add authenticated-role write policies for catalog/settings, e.g.
--        create policy categories_owner_write on public.categories
--          for all to authenticated using (true) with check (true);
--     (scoped later to a specific owner id/role claim).
--   3. Add a read policy for orders/order_items to that same owner role.
--   The service-role key remains the API/automation path and never touches
--   the browser.
-- ============================================================================
