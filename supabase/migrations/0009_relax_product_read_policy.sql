-- ============================================================================
-- Metro El Faisal — Phase 2C
-- Migration 0009: Public product read includes unavailable (out-of-stock) rows
--
-- Rationale: the storefront UI supports an "غير متوفر" (out of stock) badge and
-- a disabled add button for products where is_available = false (see
-- ProductCard and the product detail page). For that state to be representable
-- after the catalog moves to Supabase, the public read policy must include
-- unavailable products (still gated to active categories). An unavailable
-- product then REMAINS visible with its badge instead of disappearing, and the
-- cart/order flow can still treat it as not purchasable.
--
-- Security intent unchanged: public can only READ; no write policies exist for
-- anon/authenticated. Inactive CATEGORIES still hide their products.
--
-- Idempotent: drops the old policy and re-creates a relaxed one; re-running is
-- safe.
-- ============================================================================

drop policy if exists products_public_read on public.products;

create policy products_public_read
  on public.products
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.categories c
      where c.id = category_id
        and c.is_active = true
    )
  );
  -- Note: no is_available filter → out-of-stock products stay visible.
