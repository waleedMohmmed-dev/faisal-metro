-- ============================================================================
-- Metro El Faisal — Phase 2B
-- Migration 0001: Core tables (catalog + orders + settings)
--
-- Design notes:
--   * Product and category ids are TEXT and are expected to keep the values
--     already used by the frontend (p1..p40, cat-* / slug values) so that
--     saved localStorage carts and existing URLs remain valid when the
--     owner adds real catalog data through the future dashboard.
--   * No catalog rows are seeded here — the owner manages the catalog.
--   * Orders store only a PRODUCT SUBTOTAL. No delivery fee is stored,
--     calculated, or assumed anywhere in this schema.
--   * order_items snapshots product name and unit price at purchase time.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Types 
-- ----------------------------------------------------------------------------

-- Order lifecycle. New orders start as pending_confirmation and are never
-- auto-confirmed: the owner confirms manually via WhatsApp/dashbaord later.
create type order_status as enum (
  'pending_confirmation',
  'confirmed',
  'in_preparation',
  'out_for_delivery',
  'delivered',
  'cancelled'
);

-- Human-readable order numbers: MEF-0001, MEF-0002, ...
create sequence orders_number_seq;

-- Helper used by the future order-creation API (single source of truth).
create or replace function next_order_number()
returns text
language sql
as $$
  select 'MEF-' || lpad(nextval('orders_number_seq')::text, 4, '0');
$$;

-- updated_at maintenance trigger function.
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Categories
-- ----------------------------------------------------------------------------
create table public.categories (
  id          text primary key,            -- stable id, e.g. 'cat-dairy-eggs'
  name        text not null,              -- Arabic display name
  slug        text not null unique,        -- URL slug, e.g. 'dairy-eggs'
  image_url   text not null default '',    -- image source (future: storage URL)
  sort_order  integer not null default 0,  -- display order
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index idx_categories_sort   on public.categories (sort_order);
create index idx_categories_active on public.categories (is_active);

-- ----------------------------------------------------------------------------
-- 3. Products
-- ----------------------------------------------------------------------------
create table public.products (
  id                 text primary key,     -- stable id, e.g. 'p1'..'p40'
  category_id        text not null
                     references public.categories (id)
                       on update restrict
                       on delete restrict,  -- a category with products cannot be deleted
  name               text not null,
  slug               text not null unique,  -- URL slug, e.g. 'juhayna-milk-full'
  description        text not null default '',
  price              numeric(10,2) not null
                     check (price >= 0),    -- monetary values are NUMERIC, never float
  image_url          text not null default '',
  is_available       boolean not null default true,
  is_best_seller     boolean not null default false,
  is_most_requested  boolean not null default false,
  sort_order         integer not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index idx_products_category    on public.products (category_id);
create index idx_products_available   on public.products (is_available);
create index idx_products_best_seller on public.products (is_best_seller)
                                     where is_best_seller;
create index idx_products_most_requested on public.products (is_most_requested)
                                     where is_most_requested;
create index idx_products_sort        on public.products (sort_order);

-- Fuzzy / substring Arabic product search support.
create extension if not exists pg_trgm;
create index idx_products_name_trgm   on public.products using gin (name gin_trgm_ops);

-- ----------------------------------------------------------------------------
-- 4. Orders (product subtotal only — NEVER a delivery fee)
-- ----------------------------------------------------------------------------
create table public.orders (
  id               uuid primary key default gen_random_uuid(),
  order_number     text not null unique,    -- set via next_order_number()
  customer_name    text not null
                   check (char_length(customer_name) between 2 and 80),
  customer_phone   text not null
                   check (customer_phone ~ '^0?1[0125][0-9]{8}$'), -- Egyptian mobile
  status           order_status not null default 'pending_confirmation',
  product_subtotal numeric(10,2) not null
                   check (product_subtotal >= 0),
  customer_notes   text not null default '',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index idx_orders_status      on public.orders (status);
create index idx_orders_phone       on public.orders (customer_phone);
create index idx_orders_created_at  on public.orders (created_at desc);

-- ----------------------------------------------------------------------------
-- 5. Order items (price + name snapshot)
-- ----------------------------------------------------------------------------
create table public.order_items (
  id           bigint generated always as identity primary key,
  order_id     uuid not null
               references public.orders (id)
                 on update cascade
                 on delete cascade,         -- removing an order removes its items
  product_id   text
               references public.products (id)
                 on update cascade
                 on delete set null,        -- the snapshot stays even if the product row is removed
  product_name text not null,                -- SNAPSHOT at purchase time
  unit_price   numeric(10,2) not null
               check (unit_price >= 0),     -- price AT THE TIME OF PURCHASE
  quantity     integer not null
               check (quantity > 0),
  line_subtotal numeric(10,2) not null
               check (line_subtotal >= 0
                      and line_subtotal = round(unit_price * quantity, 2)),
  created_at   timestamptz not null default now()
);

create index idx_order_items_order   on public.order_items (order_id);
create index idx_order_items_product  on public.order_items (product_id);

-- ----------------------------------------------------------------------------
-- 6. Store settings (key/value configuration)
-- ----------------------------------------------------------------------------
create table public.store_settings (
  id         uuid primary key default gen_random_uuid(),
  key        text not null unique,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. updated_at triggers
-- ----------------------------------------------------------------------------
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function set_updated_at();

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function set_updated_at();

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function set_updated_at();

create trigger trg_store_settings_updated_at
  before update on public.store_settings
  for each row execute function set_updated_at();
