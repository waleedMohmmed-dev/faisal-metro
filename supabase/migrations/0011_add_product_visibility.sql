-- ============================================================================
-- Metro El Faisal — Phase 3C
-- Migration 0011: Product visibility (hidden) and the public read policy
--
-- Purpose:
--   * `is_available` already controls whether a product can be PURCHASED
--     (the create_order_with_items RPC enforces it). This migration adds a
--     separate `is_hidden` flag that controls whether a product is VISIBLE in
--     the public catalog at all. Hiding a product removes it from every public
--     listing, category page, search, and the storefront context; it does NOT
--     affect historical order snapshots.
--
--   * The public read policy is recreated so that hidden products are filtered
--     out, while unavailable (out-of-stock) products still show with their
--     "غير متوفر" badge (see migration 0009 for the relaxed visibility rule
--     and why unavailable rows must remain readable by anon).
--
-- Idempotent: adds the column only if missing and re-creates the read policy.
-- ============================================================================

alter table public.products
  add column if not exists is_hidden boolean not null default false;

create index if not exists idx_products_hidden on public.products (is_hidden);

drop policy if exists products_public_read on public.products;

create policy products_public_read
  on public.products
  for select
  to anon, authenticated
  using (
    is_hidden = false
    and exists (
      select 1
      from public.categories c
      where c.id = category_id
        and c.is_active = true
    )
  );
-- Note: hidden products disappear from the public catalog. Unavailable
-- products remain visible (with the out-of-stock badge) — same rule as 0009.
