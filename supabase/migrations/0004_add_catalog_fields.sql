-- ============================================================================
-- Metro El Faisal — Phase 2C
-- Migration 0004: Extend schema to preserve the existing catalog fields.
--
-- Phase 2B created the base tables. The existing frontend catalog also carries
-- these fields, which the UI displays and which the owner must be able to edit
-- in the dashboard. We add them so the initial migration preserves today's
-- data exactly (no information is lost).
--
-- Idempotent: every statement is "if not exists" / guarded, so re-running is
-- safe and never drops or alters existing columns.
-- ============================================================================

-- categories: Arabic description shown on category pages.
alter table public.categories
  add column if not exists description text not null default '';

-- products: existing catalog fields.
alter table public.products
  add column if not exists brand          text,
  add column if not exists unit          text not null default '',
  add column if not exists previous_price numeric(10,2)
      check (previous_price is null or previous_price >= 0),
  add column if not exists is_on_sale    boolean not null default false,
  add column if not exists is_featured   boolean not null default false;
