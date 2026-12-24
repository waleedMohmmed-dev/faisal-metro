# Phase 3C — Complete Product Management System

**Project:** Metro El Faisal Supermarket (`waleedMohmmed-dev/faisal-metro`)
**Supabase project:** `metro-el-faisal` — ref `xrawolclddupqevohtbc` (Frankfurt)
**Phase scope:** Arabic RTL product management inside the existing admin dashboard.

---

## 1. What was delivered

A production-ready, secure, owner-friendly product management UI that fully
round-trips against Supabase:

| Capability | Route / mechanism |
|---|---|
| Products table (search, filter, sort, paginate) | `GET` via `/admin/products` |
| Add product | `/admin/products/new` |
| Edit product | `/admin/products/[id]/edit` |
| Delete product (confirm dialog) | server action `deleteProduct` |
| Image upload / replace | `uploadProductImage` → Supabase Storage `product-images` |
| Price / discount / availability / visibility / order / promo flags | all form fields, persisted |
| Category assignment | category select (read-only catalog of categories) |

Every mutation is a **server action** that (1) verifies the caller is an
authorized administrator, (2) writes through the RLS-gated Supabase client,
and (3) invalidates the storefront cache. The browser never decides trusted
prices or authorizes anything.

---

## 2. Files created / changed (this phase)

| File | Change |
|---|---|
| `app/admin/products/actions.ts` | admin reads: `adminGetAllProducts`, `adminGetProductById`, `adminGetCategories` (each calls `authorizeAdmin()`) |
| `app/admin/products/create-actions.ts` | **`"use server"`** actions: `createProduct`, `updateProduct`, `deleteProduct`, `uploadProductImage` |
| `app/admin/products/page.tsx` | server page → `<ProductsList initialProducts={…}>` |
| `app/admin/products/products-list.tsx` | client list: search, 3 filters, 3 sort keys, 20/page pagination, delete-confirm dialog, promo badges |
| `app/admin/products/new/page.tsx` | create form |
| `app/admin/products/[id]/edit/page.tsx` | edit form (`notFound()` when missing) |
| `app/admin/products/product-form.tsx` | full form, image upload, flag toggles, Arabic validation |
| `lib/supabase/ssr.ts` | split out the edge client; keeps `createSSRClient`, `getAdminUser`, `authorizeAdmin` (Node-only `next/headers`) |
| `lib/supabase/middleware-client.ts` | **new** — edge-safe `createMiddlewareSSRClient` (no `next/headers`) so the admin split doesn't leak a Node import into the edge bundle |
| `middleware.ts` | now imports from `middleware-client.ts` |
| `next.config.ts` | added `xrawolclddupqevohtbc.supabase.co` to `images.remotePatterns` so the storefront can render uploaded images |
| `app/admin/layout.tsx` | added `export const instant = false` (see §6 — required for the build to pass) |
| `supabase/migrations/0008_admin_users_table.sql` | **backfill** of the Phase 3A table (already live, now in repo history) |
| `supabase/migrations/0011_add_product_visibility.sql` | `products.is_hidden` + index + public-read policy |
| `supabase/migrations/0012_admin_catalog_write_policies.sql` | admin read/write RLS on `products` + `categories` |

Pre-existing lint/type fixes made to keep the tree clean (not new features):
`components/cart/whatsapp-order-button.tsx` (unused imports, `any` → typed),
`lib/whatsapp.ts` (typed `OrderLineItem`/`OrderPriceChange`, dropped unused import),
`app/api/orders/route.ts` (`catch (err: any)` → `catch (err)`).

---

## 3. Database changes (applied live + mirrored to repo)

**Applied live via Supabase MCP (`apply_migration`):**

1. `0011_add_product_visibility_and_admin_writes` — adds
   `products.is_hidden boolean not null default false` + index
   `idx_products_hidden`, and re-creates `products_public_read` so hidden
   products are excluded from the public catalog:
   ```
   is_hidden = false AND exists (select 1 from categories c
     where c.id = products.category_id and c.is_active = true)
   ```
2. `admin_catalog_write_policies` (repo name `0012_admin_catalog_write_policies.sql`)
   — narrow admin write RLS, gated on `admin_users`:
   - `products`: admin **select / insert / update / delete**
   - `categories`: admin **select / update**
   - `admin_users`: unchanged (only the existing `admin_users_read_admin`
     self-read). No broader read/insert/delete — a customer who signs in
     cannot read the allow-list or self-promote.

**Live RLS after this phase (verified):**

```
products:
  products_public_read   (anon,authenticated)  is_hidden=false AND active-category
  admin_products_read    (authenticated)  exists(admin_users.id=auth.uid())
  admin_products_insert  (authenticated)  with check(admin_users.id=auth.uid())
  admin_products_update  (authenticated)  using + with check(admin_users.id=auth.uid())
  admin_products_delete  (authenticated)  exists(admin_users.id=auth.uid())
categories:
  categories_public_read (anon,authenticated) is_active=true
  admin_categories_read  (authenticated)  admin predicate
  admin_categories_update(authenticated)  admin predicate
admin_users:
  admin_users_read_admin (authenticated) auth.uid()=id
```

**Storage** (already live, confirmed): public bucket `product-images` with
`Public Access` (SELECT, `bucket_id='product-images'`) plus
`Authenticated Insert/Update/Delete` scoped to `bucket_id='product-images'`.

> RLS design note (Supabase gotcha honored): an UPDATE requires a SELECT
> policy first, so `admin_products_read` is present; UPDATE carries both
> `USING` and `WITH CHECK`. The publishable-key client + the owner's
> authenticated session is sufficient — no service-role key is needed or used
> on this path.

**Catalog data preserved (verified, unchanged):** 40 products, 24 active
categories; 36 products still reference local `/images/products/…` paths and
none were modified; 0 hidden, 0 unavailable.

---

## 4. Security model

- **Authorization:** server-side `authorizeAdmin()` → `getAdminUser()` reads the
  session via `createSSRClient()`, then checks `admin_users` for a row where
  `id = user.id`. It throws `غير مصرح لك بالوصول.` otherwise. Every create /
  update / delete / upload / read action calls it.
- **Defense in depth:** the same `admin_users.id = auth.uid()` predicate is
  enforced by RLS in the database, so even a bypass of app code cannot read or
  write catalog rows without admin membership.
- **No secret leakage:** the service-role key is never shipped to the browser.
  All admin writes run under the owner's authenticated session + RLS.
- **Safe delete:** `order_items.product_id` is `on delete set null` and the
  RPC snapshots `product_name`/`unit_price`, so deleting a product never
  corrupts historical orders.
- **Image integrity:** uploads are type/size-validated (jpeg/png/webp/gif,
  ≤5 MB) and written to unique `products/<uuid>.<ext>` paths; existing
  `/public/images/products/…` references are never overwritten.

---

## 5. Caching / storefront sync

- The public catalog is read through `lib/catalog.ts` (`unstable_cache`, tag
  `catalog`, 5-minute revalidate).
- Each mutation calls **`updateTag("catalog")` + `refresh()`** (Next 16
  Server-Action API — `revalidateTag` now requires a cache-life profile
  argument, so `updateTag` is the correct immediate-invalidation primitive).
- `next.config.ts` now allows the Supabase storage host for `next/image`.

---

## 6. Build / cacheComponents issue fixed

With `cacheComponents: true` (Next 16 PPR), the admin layout's blocking
runtime reads (`connection()` + `cookies()` + `auth.getUser()`) prevent every
`/admin/*` route from being fully prerendered. The static placeholder pages
(`/admin/categories`, `/admin/settings`) and the dashboard failed the build
with *“blocking-prerender-dynamic”*. Fix: a single
**`export const instant = false` on `app/admin/layout.tsx`** opts the whole
`/admin` subtree out of instant prerendering (the config inherits to all child
routes, including the client login page). This makes the admin area render on
demand — correct, since it is always dynamic anyway. No per-page flags needed.

---

## 7. Verification results

**Run and passed this session:**

| Check | Command | Result |
|---|---|---|
| Types | `pnpm exec tsc --noEmit` | ✅ exit 0 |
| Lint | `pnpm lint` | ✅ exit 0, 0 errors / 0 warnings |
| Build | `pnpm build` | ✅ exit 0 — all 18 routes built |

All three were re-run on the **final tree** (after the admin-layout `instant = false`
change and the removal of the redundant per-page flags) and all passed.

The build route table confirms admin routes are dynamic (`ƒ`) and storefront
routes stay static / partial-prerendered (`○` / `◐`):

```
ƒ /admin            ƒ /admin/categories   ƒ /admin/login
ƒ /admin/orders     ƒ /admin/products     ƒ /admin/products/new
◐ /admin/products/[id]/edit
ƒ /admin/settings   ƒ /api/orders
```

The `middleware → proxy` notice in the build log is a pre-existing Next 16
deprecation **warning** (not an error); the build succeeds.

**Verified against the live database (via Supabase MCP):**
- `0011` column + index + public-read policy present.
- `0012` admin write policies present on `products` and `categories`;
  `admin_users` still only the self-read policy.
- Storage bucket `product-images` with correctly-scoped policies.
- Catalog data intact (40 products / 24 categories; no image refs changed).

**Not executed here (environmental / out of Phase 3C scope):**
- End-to-end browser flows (create a product, edit it, upload an image,
  confirm the public storefront reflects it, set `is_hidden=true` and confirm
  it vanishes from `getAllProducts()`, set `is_available=false` and confirm the
  order RPC rejects it). These require a running app + an authenticated admin
  session; they were **not** run in this session and are not claimed as
  passing.

---

## 8. ⚠️ The owner admin account is NOT provisioned (manual step required)

**Verified live:** `auth.users` has **0 rows** and `admin_users` has
**0 rows**. The Phase 3A owner account (`waleedmoh@gmail.com`) was **not**
created in this database. Product management code and RLS are complete, but
an admin cannot sign in until an authorized account exists. Per the 3A
requirement, the password must be entered through a secure Supabase interface
and is never hardcoded here.

**Manual steps (Supabase Dashboard → project `metro-el-faisal`):**

1. **Create the owner's Auth user**
   - *Authentication → Users → Add user → “Create new user”*.
   - Email: `waleedmoh@gmail.com`.
   - Enter the owner's real password in the password field (or disable email
     confirmation if you want immediate sign-in).
2. **Copy the new user's UUID** (Users list → the user's ID).
3. **Add the user to the admin allow-list** (SQL editor, or Database →
   `admin_users` → New row):
   ```sql
   insert into public.admin_users (id, email)
   values ('<UUID_FROM_STEP_2>', 'waleedmoh@gmail.com');
   ```
4. **Sign in** at `/admin/login` with `waleedmoh@gmail.com` + the password.
   The layout re-checks `admin_users` on every load, so access is immediate.

> Do **not** hardcode the password anywhere (code, env, SQL, logs). The
> `admin_users` row is the only authorization record; RLS is what enforces
> it.

---

## 9. Known limitations / out-of-scope

- **No category CRUD** — the product form can *assign* a category; creating /
  editing / deleting categories is deferred (the `admin_categories_read/
  update` policies are in place to enable it later).
- **No order management, analytics, payments, or customer management** in
  this phase.
- **Orphaned storage files:** replacing a product image leaves the previous
  uploaded file in the bucket (never referenced again). A cleanup pass can be
  added later; deleting the old file was intentionally not wired in to avoid
  removing a file that another product still references.
- **`is_hidden` vs `is_available`:** `is_available` = purchasable (the order
  RPC enforces it; storefront shows a “غير متوفر” badge). `is_hidden` =
  visibility — hidden products disappear from all public listings but remain
  orderable if ordered by ID and available. Use them deliberately.
- **`middleware` deprecation:** Next 16 recommends the `proxy` file convention;
  migration to it is a separate, non-blocking task.
