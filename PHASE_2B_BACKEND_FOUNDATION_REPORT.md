# Metro El Faisal — Phase 2B Backend Foundation Report

**Date:** 23 December 2026
**Repository:** `https://github.com/waleedMohmmed-dev/faisal-metro`
**Workspace:** `C:\growfit\faisal-metro`
**Scope:** Backend infrastructure + database preparation only. The frontend was **not** migrated to API-based data, and no existing frontend behavior was changed. No commits were created and nothing was pushed.

---

## 1. Supabase Project Configuration

All of Phase 2B was executed against the **new, dedicated** Supabase project — neither existing project was touched.

| Property | Value |
|---|---|
| Project name | `metro-el-faisal` |
| Project ref (id) | `xrawolclddupqevohtbc` |
| API URL | `https://xrawolclddupqevohtbc.supabase.co` |
| Organization | `metro-el-faisal` (new dedicated account, org id `kctfhthaaoavlougkyaj`) |
| Region | `eu-central-1` (Frankfurt) — closest to Egypt on the free tier |
| PostgreSQL | 17.12.0 (Postgres engine 17, GA release channel) |
| Status at setup | `ACTIVE_HEALTHY` |
| Free-tier quotas | 500 MB DB · 1 GB storage · 5 GB egress · 7-day inactivity pause (see §9 risks) |
| Database host | `db.xrawolclddupqevohtbc.supabase.co` |

**Isolation confirmation:**
- The connected Supabase MCP account is the **newly created** account: its org list contains only `metro-el-faisal`, and its project list contains only `xrawolclddupqevohtbc`.
- `aswaq-elwahsh` and the EDRIS production project live in the **other** account and were neither selected, paused, nor modified at any point in this phase.

### Keys issued for the project

| Key type | Value / source | Where it is used |
|---|---|---|
| Publishable key | `sb_publishable_Nx9FzabpwVlCQpJ5K4Gf5w_lADTYZrX` | Safe for the browser (public config in `.env.example` / `NEXT_PUBLIC_*`) |
| Legacy anon key (JWT) | available in the dashboard | not used by this app |
| Service-role key (secret) | Supabase Dashboard → Project API → Keys → `service_role` → Reveal | **Server only.** Value is NOT recorded in this report or the repo; it goes into `.env.local` / Vercel server env vars |

---

## 2. Migrations (version-controlled, in-repo)

Created under `supabase/migrations/` and applied to the project through the Supabase migration history (reproducible):

| # | File | Applied as | Purpose |
|---|---|---|---|
| 1 | `supabase/migrations/0001_create_catalog_and_order_tables.sql` | `create_catalog_and_order_tables` (20261223043149) | types, sequence, functions, 5 tables, indexes, triggers |
| 2 | `supabase/migrations/0002_enable_rls_and_policies.sql` | `enable_rls_and_policies` (20261223043155) | RLS enable + 3 public read policies |
| 3 | `supabase/migrations/0003_seed_public_store_settings.sql` | `seed_public_store_settings` (20261223043201) | upsert of 7 confirmed public settings rows |

All three applied successfully (`apply_migration` returned `success: true`), and `list_migrations` confirms all three are in the database history.

---

## 3. Database Schema

### 3.1 `categories`
| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | stable, matches existing frontend ids (`cat-*`) |
| `name` | `text` not null | Arabic display name |
| `slug` | `text` not null unique | URL slug |
| `image_url` | `text` default `''` | future storage URL |
| `sort_order` | `int` default 0 | display order |
| `is_active` | `bool` default `true` | |
| `created_at` / `updated_at` | `timestamptz` | updated_at via trigger |

Indexes: `idx_categories_sort`, `idx_categories_active`.

### 3.2 `products`
| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | stable, matches existing `p1..p40` |
| `category_id` | `text` FK → `categories(id)` | `ON DELETE RESTRICT` (a category with products cannot be deleted) |
| `name` | `text` not null | |
| `slug` | `text` not null unique | |
| `description` | `text` default `''` | |
| `price` | `numeric(10,2)` not null, `check (price >= 0)` | monetary values are NUMERIC, never float |
| `image_url` | `text` default `''` | |
| `is_available` | `bool` default `true` | |
| `is_best_seller` / `is_most_requested` | `bool` default `false` | owner-curated curation flags |
| `sort_order` | `int` default 0 | |
| `created_at` / `updated_at` | `timestamptz` | updated_at via trigger |

Indexes: `idx_products_category`, `idx_products_available`, partial indexes `idx_products_best_seller` / `idx_products_most_requested`, `idx_products_sort`, GIN trigram `idx_products_name_trgm` (Arabic/substring search, `pg_trgm` extension created).

**No product rows were inserted.** The store owner manages the catalog (products, prices, availability, categories) through the future dashboard — the database contains zero fabricated or illustrative prices.

### 3.3 `orders` (product subtotal only — no delivery fee anywhere)
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` PK default `gen_random_uuid()` | |
| `order_number` | `text` not null unique | human-readable, set by `next_order_number()` (`MEF-0001`…), sequence `orders_number_seq` |
| `customer_name` | `text` not null, length 2–80 | |
| `customer_phone` | `text` not null, Egyptian mobile regex `^0?1[0125][0-9]{8}$` | |
| `status` | enum `order_status` default **`pending_confirmation`** | values: `pending_confirmation, confirmed, in_preparation, out_for_delivery, delivered, cancelled`. Orders are **never auto-confirmed**; the default is `pending_confirmation` |
| `product_subtotal` | `numeric(10,2)` not null, `>= 0` | **product subtotal only** — the schema has no delivery-fee column and nothing computes or assumes one |
| `customer_notes` | `text` default `''` | |
| `created_at` / `updated_at` | `timestamptz` | updated_at via trigger |

Indexes: `idx_orders_status`, `idx_orders_phone`, `idx_orders_created_at`.

### 3.4 `order_items` (price + name snapshot)
| Column | Type | Notes |
|---|---|---|
| `id` | `bigint identity` PK | |
| `order_id` | `uuid` FK → `orders(id)` | `ON DELETE CASCADE` (removing an order removes its items) |
| `product_id` | `text` FK → `products(id)` nullable | `ON DELETE SET NULL` — the snapshot stays even if the product row is later removed |
| `product_name` | `text` not null | **snapshot at purchase time** |
| `unit_price` | `numeric(10,2)` not null, `>= 0` | **price at purchase time** |
| `quantity` | `int` not null, `> 0` | |
| `line_subtotal` | `numeric(10,2)` not null | enforced `= round(unit_price * quantity, 2)` by CHECK constraint |
| `created_at` | `timestamptz` | |

Indexes: `idx_order_items_order`, `idx_order_items_product`.

### 3.5 `store_settings`
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` PK | |
| `key` | `text` not null unique | |
| `value` | `jsonb` not null | |
| `updated_at` | `timestamptz` | via trigger |

Seeded with 7 rows (see §4). This is the configuration channel for WhatsApp numbers and **informational** delivery messages only.

### 3.6 Supporting objects
- `order_status` enum, `orders_number_seq` sequence, `next_order_number()` function, `set_updated_at()` trigger function, 4 `trg_*_updated_at` BEFORE UPDATE triggers (verified present on categories, products, orders, store_settings).
- Deletion behaviors were chosen deliberately:
  - `products.category_id → categories`: **RESTRICT** (protects the catalog).
  - `order_items.order_id → orders`: **CASCADE** (an order owns its items).
  - `order_items.product_id → products`: **SET NULL** (order history survives catalog edits).

---

## 4. Seed Data (public settings only)

`0003_seed_public_store_settings.sql` upserts exactly these keys (all confirmed, taken from the existing `data/site-info.ts` / checkout copy):

| Key | Content (summary) |
|---|---|
| `store_address` | سيدي بشر، عمارة 10، مدخل مدينة فيصل، الإسكندرية |
| `landline` | `035372933` |
| `facebook_url` | the store's Facebook page URL |
| `working_hours` | خدمة 24 ساعة |
| `whatsapp_numbers` | primary `01055822824` / secondary `01115308010` with international forms |
| `whatsapp_group_url` | the existing WhatsApp group invite link |
| `delivery_messages` | `free_delivery_text` = «التوصيل مجاني عند الطلب بـ 1000 جنيه», `time_text` = «مدة توصيل الأوردر من 20 إلى 30 دقيقة» + a `note` stating these are informational only and **no delivery fee is computed or assumed** |

**Not seeded (by design):** catalog products, categories, any price, any delivery fee, any order rows. The seed is idempotent (`on conflict do update`), so re-running it never duplicates rows.

---

## 5. Row Level Security — Policies & Decisions

RLS is **enabled on all five tables**. Public access runs through the publishable/anon key only; the service-role key (server env var) bypasses RLS for the future API/dashboard.

| Table | Policy | Roles | Command | `using` expression |
|---|---|---|---|---|
| `categories` | `categories_public_read` | `anon`, `authenticated` | SELECT | `is_active = true` |
| `products` | `products_public_read` | `anon`, `authenticated` | SELECT | `is_available = true AND EXISTS (category active)` |
| `store_settings` | `store_settings_public_read` | `anon`, `authenticated` | SELECT | `key IN (whitelist of 7 public keys)` |
| `orders` | **none** | — | — | deny by default (no policy = no access for anon/authenticated) |
| `order_items` | **none** | — | — | deny by default |

Decisions:
- **Orders / order items have zero public policies on purpose.** No customer or order information is reachable with the public key. Verified live in §8.
- No `INSERT/UPDATE/DELETE` policies exist for `anon` or `authenticated` on any table — writes are service-role only (future order API, future owner dashboard).
- **Future owner auth (Phase 3):** when Supabase Auth is added for the owner, `authenticated`-scoped write policies will be attached with narrow `using`/`with check` expressions tied to the owner identity. The service-role key remains the API path and is never used in the browser.
- No permissive policies were created "for convenience" — the anon role's entire capability set is: read active categories, read available products, read the 7 whitelisted settings keys.

### Live RLS verification (executed against the REST API with the publishable key)

| Test | Result |
|---|---|
| `GET /rest/v1/store_settings?select=key` with publishable key | ✅ returned exactly the 7 whitelisted keys |
| `GET /rest/v1/orders` | ✅ returned `[]` (invisible to public) |
| `GET /rest/v1/order_items` | ✅ returned `[]` |
| `POST /rest/v1/orders` (public) | ✅ rejected — `HTTP 401` |
| `POST /rest/v1/store_settings` (public) | ✅ rejected — `HTTP 401` |

---

## 6. Environment Configuration (Next.js)

New/changed project files:

| File | Purpose |
|---|---|
| `.env.example` | Copy template documenting all variables; contains **only** public values (API URL + publishable key) and an empty placeholder for the secret |
| `lib/supabase/server.ts` | Server-only Supabase client factory (`getSupabaseAdmin()`). Reads `SUPABASE_SERVICE_ROLE_KEY` (throws with guidance if missing), caches one client instance. Intended only for Route Handlers / server components; first consumer arrives in Phase 2D |
| `supabase/migrations/*.sql` | Version-controlled DDL + seed (see §2) |
| `package.json` / lockfile | added `@supabase/supabase-js@2.121.0` |

Required environment variables (full list in `.env.example`):

| Variable | Public? | Value |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | yes | `https://xrawolclddupqevohtbc.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes | `sb_publishable_Nx9FzabpwVlCQpJ5K4Gf5w_lADTYZrX` |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Reveal from the dashboard, put in `.env.local` locally and in Vercel env vars (raw/server scope) — **never** prefixed `NEXT_PUBLIC_`, **never** committed |

Secret hygiene: `.gitignore` already contains `.env*`, so `.env.local` (and any real key) is excluded from version control. Nothing secret was written into any tracked file.

---

## 7. Frontend Preservation

- No existing source file was modified. Only additions: `.env.example`, `lib/supabase/server.ts`, `supabase/migrations/`, one new dependency.
- All Phase 1 work (catalog UI, cart, WhatsApp checkout, slider, banners, dairy-first layout, RTL/Arabic) remains exactly as it was — the app still runs on its hardcoded `data/*` arrays.
- Business workflow preserved in the schema: orders start `pending_confirmation`, store a product subtotal only (no fee), snapshot item name/price, and are manually confirmed by the owner outside the website.

---

## 8. Verification Results

Executed during this phase (all results above are real, not assumed):

1. **Migrations:** `apply_migration` succeeded 3×; `list_migrations` shows all three in history with timestamps.
2. **Tables:** `list_tables` (verbose) confirms all five tables with expected columns, PKs, and FK constraints (`products.category_id → categories`, `order_items.order_id → orders`, `order_items.product_id → products`).
3. **Indexes:** 22 indexes listed from `pg_indexes` (PKs + unique keys + all `idx_*` including the partial and GIN trigram indexes).
4. **Triggers:** 4 `trg_*_updated_at` BEFORE UPDATE triggers confirmed via `information_schema.triggers`.
5. **RLS:** enabled on all 5 tables; 3 public SELECT policies confirmed via `pg_policies`; live REST tests with the publishable key show orders/order_items are unreadable and unwritable to the public (401 on insert).
6. **Secrets:** no key material in tracked files; service-role key placeholder is empty in `.env.example`.
7. **Frontend build health (all executed, all passed):**
   - `pnpm lint` → exit 0, no errors.
   - `pnpm exec tsc --noEmit` → exit 0, no type errors.
   - `pnpm build` → exit 0, compiled in 3.1s, **73 static pages generated** (same route set as before Phase 2B: `/`, `/cart`, `/categories`, `/categories/[slug]` ×24, `/products/[slug]` ×40, `/search`). The existing frontend remains fully functional.

---

## 9. Known Risks & Remaining Manual Steps

**Risks (unchanged from Phase 2A, now applicable):**
- Free-plan inactivity pause after 7 days (mitigation: live store traffic, or a scheduled ping; or upgrade later).
- No automated backups on Free (mitigation: weekly SQL export from the dashboard, or upgrade to Pro for daily backups).
- 500 MB DB / 1 GB storage free caps — years of headroom at this catalog size.

**Manual steps for the owner / deployment:**

1. **Obtain the service-role key** — Supabase dashboard (`metro-el-faisal` → Project API → Keys → `service_role` → Reveal, enable confirmation if required).
2. **Local:** `copy .env.example .env.local` and paste the service-role key into `SUPABASE_SERVICE_ROLE_KEY`.
3. **Vercel:** add environment variables — `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` (**Raw / server scope**, so it is not inlined into the client bundle).
4. **Confirm the Vercel project** stays on its current plan for now (no paid service was purchased; no Vercel settings were changed).

**Blocked / out of scope (Phase 2C+):**
- Frontend migration to API data (Phase 2C).
- Order-creation API + WhatsApp integration (Phase 2D).
- Owner dashboard + Supabase Auth (Phase 3).
- Catalog data entry (owner's task, via dashboard/SQL editor).

---

## 10. Final Confirmation

Phase 2B is complete: the dedicated `metro-el-faisal` Supabase project (Frankfurt, new isolated account) now contains the full 5-table schema with version-controlled migrations, RLS with public read-only access to active categories / available products / whitelisted settings, zero public access to order data, confirmed settings-only seed, and server-safe Next.js environment scaffolding. **No existing Supabase project was touched. The existing frontend is unchanged; lint, `tsc --noEmit`, and the production build all pass (exit 0, 73 pages).**

**Awaiting approval to proceed with Phase 2C** (frontend runs on live database data).
