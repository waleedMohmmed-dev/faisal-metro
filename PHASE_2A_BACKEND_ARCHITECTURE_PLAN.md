# Metro El Faisal — Phase 2A Backend Architecture & Foundation Plan

**Date:** 23 December 2026
**Repository:** `https://github.com/waleedMohmmed-dev/faisal-metro`
**Workspace:** `C:\growfit\faisal-metro`
**Scope:** Planning, inspection, and technical evaluation only. No source files were modified. No backend resources were created. No dependencies were installed. No commits or pushes were made.

**Verification labels:** `[VERIFIED]` = checked directly in the working tree during this phase. `[RECOMMENDATION]` = proposed action, not yet done. `[OPEN]` = decision required from the store owner.

---

## 1. Existing Project Architecture & Findings

### 1.1 What exists today

The application is a **frontend-only** Arabic supermarket storefront:

- **Stack:** Next.js 16.4.6 (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`), React 19.3.0, TypeScript strict, Tailwind CSS 4.3.3, pnpm 12.3.0. `[VERIFIED]`
- **Locale:** `<html lang="ar" dir="rtl">`, Tajawal font, Arabic-only UI, light mode. `[VERIFIED]`
- **Catalog:** 40 products (`p1`–`p40`) and 24 categories in hard-coded TypeScript under `data/`. `[VERIFIED]`
- **Cart:** Single React Context (`context/cart-context.tsx`) persisted to `localStorage` under the key `metro-el-faisal-cart`, stored as `CartItem[]` (`{ productId, quantity }`) and validated against the static product list on hydration. `[VERIFIED]`
- **Checkout:** `lib/whatsapp.ts` builds an Arabic order message; `WhatsAppOrderButton` lets the customer choose one of two numbers (main `01055822824`, secondary `01115308010`) and opens `https://wa.me/<intl>?text=<message>` in a new tab. **No order record is ever created.** `[VERIFIED]`
- **Sections driven by flags/lists:**
  - Best Sellers → `products.filter(p => p.isBestSeller)` (19 items). `[VERIFIED]`
  - Most Requested → hard-coded 21-ID mock list in `data/most-requested.ts` (first 10 shown). Explicitly labeled demo data. `[VERIFIED]`
  - Offers → `products.filter(p => p.isOnSale)` (8 items, all with `previousPrice`). `[VERIFIED]`
- **Search:** client-side substring match over name/brand/description/slug (`searchProducts` in `data/products.ts`); no category-name matching, no Arabic normalization. `[VERIFIED]`
- **Delivery/business copy:** "التوصيل مجاني عند الطلب بـ 1000 جنيه" and "مدة توصيل الأوردر من 20 إلى 30 دقيقة" are duplicated in `promotional-banner.tsx` and `cart-summary.tsx` as literal strings. `CartContext` computes `total === subtotal` — **no delivery fee is ever charged**. `[VERIFIED]`
- **Store settings:** hard-coded in `data/site-info.ts` (address: سيدي بشر، عمارة 10، مدخل مدينة فيصل، الإسكندرية; two WhatsApp numbers; landline `035372933`; Facebook URL; "خدمة 24 ساعة"). `[VERIFIED]`
- **Environment/deployment:** no `.env*` files, no `vercel.json`, no API routes, no middleware. `@vercel/analytics` is mounted. `metadataBase` is `http://localhost:3000` (production concern). `[VERIFIED]`
- **Images:** all local under `public/images/` (53 product PNGs, 12 category PNGs, logo JPEG). `next.config.ts` declares unused `remotePatterns`. 4 of 40 products have `image: ""` (text fallback via `SmartImage`). `[VERIFIED]`
- **Git state at planning time:** clean tree at commit `63f53f4` ("chore: commit Phase 0 audit report and Phase 1A/1E frontend assets"); only untracked paths are `.opengravity/` and `kilo.json`. `[VERIFIED]`

### 1.2 Facts that drive the backend design

| Fact | Backend consequence |
|---|---|
| Prices are explicitly marked illustrative, not approved by the owner | Seed the DB with placeholders, then correct prices in the DB before going live — **never** treat the current numbers as the store's real prices. `[OPEN]` |
| Cart stores only `{ productId, quantity }` | Stable product IDs (`p1`–`p40`) must be preserved in the DB so saved carts survive the migration. |
| `total === subtotal` today; "free at 1000 EGP" is display-only | Delivery-fee rule is undecided; the schema must support a fee, and the business rule must be decided before order creation. `[OPEN]` |
| "Most requested" is a fabricated mock list | It must be replaced by either (a) admin-curated flags, or (b) real request events. Both are planned; curation first. |
| Every catalog access is a direct import of `data/*` from both server and client components | A data-access layer is mandatory before swapping the source; component APIs must stay stable. |
| Static generation prebuilds all 40 product and 24 category pages | After DB migration, these pages must switch to dynamic rendering or ISR revalidation; `notFound()` for unknown slugs. |
| WhatsApp is the only channel that records an order today | Orders must be created **server-side first** (with an order number), then the WhatsApp deep-link is generated with that number, so every order becomes visible/trackable. |
| Store operates 24 h and delivers in ~20–30 min | Latency for Egyptian customers matters: pick a DB region close to Egypt. |
| Owner has two existing Supabase projects (`aswaq-elwahsh`, a second default project) | Per instructions, **neither is reused**. Metro El Faisal gets its own isolated Supabase project. |

---

## 2. Backend Options Comparison

Evaluated against this project's real constraints: a small catalog (40 products), very low traffic at start (single-neighborhood supermarket), WhatsApp-based ordering (no payments), eventual owner-administered catalog, images, and deployment on Vercel.

| Criterion | **Supabase** (Postgres + PostgREST + Storage + Auth) | **Managed Postgres + API layer** (Neon/RDS + Next.js Route Handlers) | **Other managed backends** (Firebase, Appwrite, PocketBase) |
|---|---|---|---|
| Free tier | 500 MB DB, 1 GB storage, 5 GB egress; **paused after 7 days of inactivity**; max 2 active free projects; Edge Functions 500k calls/mo | Neon: 1 GB storage, 100 CU-h/mo, scales to zero (no inactivity suspension), 5 GB egress. RDS free tier is us-east-1-only and time-limited. | Firestore free: 1 GB / 50 k reads/day — read quota burns fast for a catalog site; Appwrite free: managed but different data model; PocketBase needs a VPS (not managed). |
| DB capability | Full Postgres 17, migrations, RLS, PostgREST auto-REST | Same Postgres engine; API is built yourself | Firestore: document store, no relational integrity; weak for order-line snapshots and joins |
| API development | Immediate PostgREST REST; Edge Functions for custom logic; or use it as a pure DB behind your own Next.js Route Handlers | You write the API yourself (Next.js Route Handlers on Vercel) | Varies |
| Auth (future admin) | Built-in Supabase Auth + Row Level Security; dashboard sign-in for the owner from day one | Must build/own auth separately | Firebase Auth is good but coupled to Firestore |
| Image/file storage | 1 GB managed storage, public buckets, on-the-fly resizing — **fits the ~65 images** | S3/R2 + your own serving code | Appwrite Storage similar; Firestore stores 10 MB docs max |
| Security model | RLS + service/anon key separation, per-table policies | Depends on wiring; Neon offers read-only pooler URLs | Varies |
| Vercel compatibility | Fully compatible — Supabase is a plain HTTPS service; no runtime coupling | Neon has a first-party Vercel Marketplace integration (Vercel's own "Vercel Postgres" was deprecated in favor of Neon) | Firebase works on Vercel but is a different data model |
| Latency for customers in Egypt | No MENA region. Closest options: `eu-central-1` (Frankfurt, ~2,800 km from Cairo), `eu-west-1` (Ireland). | Neon regions: `aws-eu-central-1` (Frankfurt) is closest to Egypt too. | Firebase closest is `europe-west` |
| Cost as store grows | Pro ≈ $25/mo (first 10 k MAU); DB grows by 10 GB steps | Neon Launch $19/mo (30 GB); Vercel Pro $20/seat once commercial | Varies |
| Ease of maintenance | One dashboard for DB, storage, auth, logs, SQL editor; Supabase MCP already connected in this workspace | Two systems (DB + API runtime) to keep separate | Firebase is a large lock-in |

**Latency note:** there is no free MENA Postgres option. Frankfurt (`eu-central-1`) gives the lowest round-trip to Egypt (~30–40 ms typical); Ireland is marginally worse. Because the storefront ISR-caches pages and the browser only talks to Vercel's CDN, DB latency matters for server-side queries, not for the customer's phone — both regions are comfortable.

### 2.1 Recommendation: **Supabase, in a new dedicated project**

**Primary recommendation: a brand-new, isolated Supabase project (recommended region `eu-central-1` Frankfurt, fallback `eu-west-1`), consumed by the Next.js app through a thin API layer of Next.js Route Handlers (server-side, service-role key), with Supabase Storage for product/category images.**

Technical reasons:

1. **One managed system covers everything the store needs now and next:** Postgres (catalog + orders), Storage (the ~65 images, 1 GB free), and Auth (future owner admin). Managed-Postgres-only alternatives split these across three providers and push image hosting onto you.
2. **The catalog is relational by nature** (category 1—* product; order 1—* line items with price snapshots). Postgres integrity beats a document store; Firestore's free read quota (50 k reads/day) would be consumed quickly by a public storefront revalidating pages.
3. **Neon is the strongest alternative and a safe fallback:** same Postgres engine, no inactivity pause, Vercel Marketplace integration. It loses on the *combination* — no built-in managed object storage or auth in the same account — and on operational simplicity. `[RECOMMENDATION]`
4. **Vercel compatibility is trivial:** Supabase is just an HTTPS service; the frontend deployment shape doesn't change. The API layer lives inside the same Next.js app (Route Handlers), so there is **no second hosting service to manage**.

Trade-offs and expected limitations to accept:

- **Free-plan inactivity pause (7 days):** a live 24 h supermarket with daily browsing/orders will not trigger it; if the site goes quiet for a week, the project pauses and the owner clicks "Resume" (data retained up to 1 year). Mitigation: occasional scheduled ping, or Pro once stable.
- **500 MB database:** years of headroom at this scale (10 k orders ≈ a few MB). Images don't count (Storage: 1 GB ≈ thousands of images).
- **No automated backups on Free** (no PITR). Mitigation: weekly SQL export from the dashboard (documented owner task) or upgrade to Pro for daily backups.
- **No MENA region:** ~30–45 ms extra server-side DB latency; imperceptible with ISR-cached pages. Acceptable.

**Do not reuse** `aswaq-elwahsh` or the other existing Supabase project — the new project isolates data, credentials, billing, and pause behavior for Metro El Faisal.

---

## 3. Recommended Backend Stack (summary)

| Concern | Choice |
|---|---|
| Database | Supabase Postgres 17, **new project**, region `eu-central-1` (Frankfurt) |
| Data access from the app | Next.js **Route Handlers** (Node runtime) calling Supabase via `@supabase/supabase-js` with the **service-role key** — server-side only, never shipped to the browser |
| Public catalog reads | Same Route Handlers, rendered into ISR pages (`revalidate` ≈ 60 s); the PostgREST anon key is **not** used from the browser |
| Images | Supabase **Storage**, public bucket `public-images`; DB stores the object path |
| Orders | Created server-side (Route Handler), persisted in one transaction, then the WhatsApp deep-link is generated **with the order number** |
| Admin (later) | Supabase **Auth** (owner email/password or Google) + RLS on writes; until then, catalog edits happen in the Supabase Dashboard/SQL editor — zero extra code |
| Frontend hosting | Vercel (unchanged). Caveat: Vercel Hobby is for non-commercial personal projects; a live commercial store on Vercel should use the **Pro plan ($20/seat)** — or Hobby if the owner accepts the ToS nuance. `[OPEN]` |
| Analytics | Keep `@vercel/analytics` |

---

## 4. Proposed Database Schema

Design principles: **5 tables only** (categories, products, orders, order_items, store_settings); curation flags live on `products`; order line items snapshot name and price. No customer accounts at launch (the phone number in `orders` is the customer identity — a `customers` table is a Phase-3 concern).

```sql
-- 1. Categories -----------------------------------------------------------
create table categories (
  id            text primary key,          -- 'cat-dairy-eggs', ... (stable, preserves current UI links)
  slug          text not null unique,      -- 'dairy-eggs' (URLs)
  name          text not null,            -- Arabic display name
  description   text not null default '',
  image         text not null default '', -- storage object path or ''
  display_order integer not null default 0,
  is_visible    boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 2. Products -------------------------------------------------------------
create table products (
  id                text primary key,      -- 'p1'..'p40' → keeps existing carts & URLs valid
  slug              text not null unique,
  name              text not null,
  description       text not null default '',
  price             numeric(10,2) not null check (price >= 0),
  previous_price    numeric(10,2) check (previous_price >= 0),
  unit              text not null default '',   -- 'كيلو', 'علبة', ...
  image             text not null default '',
  brand             text,
  category_id       text not null references categories(id),
  is_available      boolean not null default true,
  is_visible        boolean not null default true,  -- hide without deleting
  is_on_sale        boolean not null default false,
  is_best_seller    boolean not null default false,
  is_most_requested boolean not null default false, -- replaces the mock list
  stock_quantity    integer,               -- NULL = no inventory tracking (until Phase 3)
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (not is_on_sale or previous_price is not null)
);

create index idx_products_category     on products(category_id) where is_visible;
create index idx_products_flags_bs     on products(is_best_seller) where is_best_seller;
create index idx_products_flags_mr     on products(is_most_requested) where is_most_requested;
create extension if not exists pg_trgm;
create index idx_products_name_trgm    on products using gin (name gin_trgm_ops);

-- 3. Orders ---------------------------------------------------------------
create type order_status as enum (
  'new','confirmed','preparing','out_for_delivery','delivered','cancelled'
);

create table orders (
  id             uuid primary key default gen_random_uuid(),
  order_number   text not null unique,     -- 'MEF-0042', human-readable, sent in WhatsApp
  customer_name  text not null check (char_length(customer_name) between 2 and 80),
  phone          text not null check (phone ~ '^0?1[0125][0-9]{8}$'), -- Egyptian mobile
  address        text not null check (char_length(address) between 10 and 300),
  notes          text not null default '',
  subtotal       numeric(10,2) not null check (subtotal >= 0),
  delivery_fee   numeric(10,2) not null default 0 check (delivery_fee >= 0),
  total          numeric(10,2) not null check (total >= 0),
  status         order_status not null default 'new',
  channel        text not null default 'whatsapp',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index idx_orders_status     on orders(status);
create index idx_orders_created_at on orders(created_at desc);

create sequence order_number_seq;
-- order_number is set server-side: 'MEF-' || lpad(nextval('order_number_seq')::text, 4, '0')

-- 4. Order items (price + name snapshot) -----------------------------------
create table order_items (
  id            bigint generated always as identity primary key,
  order_id      uuid not null references orders(id) on delete cascade,
  product_id    text references products(id),   -- nullable: survives even if the product row is removed
  product_name  text not null,                   -- SNAPSHOT at purchase time
  product_price numeric(10,2) not null,          -- SNAPSHOT unit price at purchase time
  quantity      integer not null check (quantity > 0),
  line_total    numeric(10,2) not null check (line_total >= 0),
  created_at    timestamptz not null default now()
);

create index idx_order_items_order   on order_items(order_id);
create index idx_order_items_product  on order_items(product_id);

-- 5. Store settings (key/value) --------------------------------------------
create table store_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
```

### 4.1 `store_settings` seed keys

| Key | Type | Example value |
|---|---|---|
| `brand_name` | string | `"مترو الفيصل"` |
| `address` | string | current address text |
| `whatsapp_numbers` | object | `{ "primary": {"label":"الرقم الرئيسي","national":"01055822824","international":"201055822824"}, "secondary": {...} }` |
| `whatsapp_group_url` | string | the existing group invite link |
| `facebook_url` | string | current URL |
| `landline` | string | `035372933` |
| `working_hours` | string | `خدمة 24 ساعة` |
| `delivery` | object | `{ "freeThreshold": 1000, "feeBelowThreshold": 25, "timeMessage": "من 20 إلى 30 دقيقة" }` |
| `minimum_order` | object | `{ "enabled": false, "amount": null }` |

Values for `delivery` are **placeholders** — the fee amount and whether a fee exists at all are open business decisions.

### 4.2 How snapshots protect order history

`order_items` denormalizes `product_name` and `product_price` at purchase time (the FK to `products` is kept, nullable, for traceability). Later price changes, renames, or even product deletion **cannot** rewrite an old order's content. `orders.subtotal/total` are recomputed server-side at creation, and the same snapshot values feed the WhatsApp message.

### 4.3 Seed migration

A one-time local script (Node, run once by the developer — not part of the store owner's workflow) reads `data/products.ts` + `data/categories.ts`, maps them 1:1 (IDs `p1`–`p40` and `cat-*` slugs preserved exactly), and upserts into the DB. Prices are seeded as illustrative and corrected by the owner afterwards. `is_most_requested` is seeded from the current 21-ID list as an explicit hand-over, immediately ending its "mock" status; the owner confirms which products they actually want featured.

---

## 5. API Design

**Location:** Next.js Route Handlers in the existing app (`app/api/...`), Node runtime, single data source: Supabase (service-role, server-side). JSON everywhere. All public read endpoints require **no** authentication and serve only `is_visible = true` rows. Money is never trusted from the client.

Conventions: `Content-Type: application/json`; errors as `{ "error": { "code": "...", "message": "..." } }`; catalog responses mirror today's TypeScript types (camelCase, same field names) so the frontend swap is mechanical.

### 5.1 Public catalog & settings (read-only)

| # | Method & URL | Purpose | Params | Auth |
|---|---|---|---|---|
| 1 | `GET /api/products` | List products | `category` (slug), `flag` (`best-seller` \| `most-requested` \| `on-sale`), `q`, `limit`, `offset` — optional, composable | none |
| 2 | `GET /api/products/[slug]` | Product detail + up to 8 related from same category | path `slug` | none |
| 3 | `GET /api/categories` | Categories list (visible; `all=true` for empty/invisible) | query | none |
| 4 | `GET /api/categories/[slug]` | Category + its products | path `slug` | none |
| 5 | `GET /api/settings` | Public store settings | none | none |

**Examples**

`GET /api/products?flag=best-seller&limit=10` →

```json
{
  "data": [
    {
      "id": "p1",
      "slug": "juhayna-milk-full",
      "name": "حليب جهينة كامل الدسم",
      "description": "حليب جهينة كامل الدسم طازج…",
      "price": 35,
      "previousPrice": 40,
      "unit": "لتر",
      "image": "https://<ref>.supabase.co/storage/v1/object/public/public-images/products/juhayna-milk-full.png",
      "brand": "جهينة",
      "categoryId": "cat-dairy-eggs",
      "categorySlug": "dairy-eggs",
      "isAvailable": true,
      "isOnSale": true,
      "isBestSeller": true
    }
  ],
  "meta": { "count": 10, "limit": 10 }
}
```

`GET /api/products/chicken-frozen` →

```json
{
  "data": {
    "id": "p18",
    "slug": "chicken-frozen",
    "name": "دجاج مجمد كامل",
    "description": "دجاج كامل مجمد، جودة عالية وطازج.",
    "price": 110,
    "previousPrice": 125,
    "unit": "كيلو",
    "image": "https://…/public-images/products/chicken-frozen.png",
    "brand": "مترو الفيصل",
    "isAvailable": true,
    "isOnSale": true,
    "categoryId": "cat-meat-poultry-seafood",
    "categorySlug": "meat-poultry-seafood",
    "related": [
      { "id": "p19", "slug": "beef-minced", "name": "لحم بقري مفروم", "price": 190, "image": "…" }
    ]
  }
}
```

`GET /api/categories/beverages` →

```json
{
  "data": {
    "id": "cat-beverages",
    "slug": "beverages",
    "name": "المشروبات",
    "description": "مشروبات باردة وساخنة وعصائر طبيعية.",
    "image": "https://…/public-images/categories/beverages.png",
    "productCount": 5,
    "products": [
      { "id": "p21", "slug": "water", "name": "مياه معدنية 1.5 لتر", "price": 6, "image": "…", "unit": "زجاجة" }
    ]
  }
}
```

`GET /api/settings` →

```json
{
  "data": {
    "brandName": "مترو الفيصل",
    "address": "سيدي بشر، عمارة 10، مدخل مدينة فيصل، الإسكندرية.",
    "whatsappNumbers": [
      { "label": "الرقم الرئيسي", "number": "01055822824", "international": "201055822824" },
      { "label": "الرقم الثانوي", "number": "01115308010", "international": "201115308010" }
    ],
    "whatsappGroupUrl": "https://chat.whatsapp.com/FZWKkRyuI0a71Jxk09dh0W?s=sw&p=i&iam=2",
    "facebookUrl": "https://web.facebook.com/profile.php?id=61592495426358",
    "workingHours": "خدمة 24 ساعة",
    "delivery": { "freeThreshold": 1000, "feeBelowThreshold": 25, "timeMessage": "من 20 إلى 30 دقيقة" }
  }
}
```

**Validation notes:** unknown slug → `404`; unknown flag → `400`. Search `q` is trimmed, case-insensitive `ILIKE` over `name`, `brand`, `description` (trigram index added for fuzzy match as the catalog grows). Results always exclude `is_visible = false`; `is_available = false` products are **included** and flagged, so the existing "غير متوفر" badge keeps working.

### 5.2 Orders (write)

`POST /api/orders`

Request (client sends **no** money values):

```json
{
  "customer": {
    "name": "أحمد محمد",
    "phone": "01012345678",
    "address": "مدينة فيصل، شارع الجمهورية، عمارة 7، شقة 3"
  },
  "items": [ { "productId": "p1", "quantity": 2 }, { "productId": "p18", "quantity": 1 } ],
  "notes": "الطلب بعد العصر لو أمكن",
  "channel": "whatsapp",
  "chosenNumber": "201055822824"
}
```

Server behavior: load items → recompute prices from the DB → apply the delivery-fee rule from `store_settings` → one Postgres transaction: insert `orders` + `order_items`, advance `order_number_seq` → return:

```json
{
  "data": {
    "id": "7c9e6679-…",
    "orderNumber": "MEF-0042",
    "status": "new",
    "items": [
      { "productName": "حليب جهينة كامل الدسم", "price": 35, "quantity": 2, "lineTotal": 70 },
      { "productName": "دجاج مجمد كامل", "price": 110, "quantity": 1, "lineTotal": 110 }
    ],
    "subtotal": 180,
    "deliveryFee": 25,
    "total": 205,
    "whatsappUrl": "https://wa.me/201055822824?text=…"
  }
}
```

The frontend then opens `whatsappUrl` (message built **server-side** from the saved order, including the order number). The customer still presses Send in WhatsApp — but the order now exists in the DB *before* the chat, so if the customer never sends, the owner still sees it in the dashboard and can call.

**Validation (all server-side):** name 2–80 chars; Egyptian mobile regex; address 10–300 chars; 1–50 lines, quantity 1–99; unknown/unavailable/invisible product IDs rejected with `422` + a list of which items were dropped; a per-phone throttle limits repeated open orders within an hour.

`GET /api/orders/[orderNumber]?phone=...` (public, number+phone lookup) is optional for Phase 2E.

### 5.3 Admin (sketched now so the schema never blocks it; built in Phase 3)

- `PATCH /api/admin/products/[id]` — price, availability, flags, image. Supabase Auth + RLS, owner role only.
- `PATCH /api/admin/orders/[id]` — status transitions only (new → confirmed → preparing → out_for_delivery → delivered / cancelled).
- Until the admin UI exists, the owner edits the catalog in the Supabase Dashboard (tables + SQL editor) — zero extra code.

---

## 6. Frontend Integration Strategy

Goal: **the storefront never breaks during migration** — every step is independently deployable.

### 6.1 Data-access layer (the key seam)

Today every component imports `data/*` directly. Introduce `lib/data/` (a new folder; no existing file moves or renames):

```
lib/data/
  product-repository.ts   // getProductsByCategory, getProductBySlug, getBestSellers,
                          // getMostRequested, getOnSale, searchProducts, getCategories…
  settings-repository.ts  // getStoreSettings()
```

- **Step A (pure refactor, zero behavior change):** the repository functions initially wrap the existing `data/*` arrays. All components/pages switch to calling the repository. Existing IDs/slugs unchanged.
- **Step B (backend switch):** reimplement the same function signatures over the new `/api/*` routes, selected by one flag (`NEXT_PUBLIC_USE_BACKEND_API`). Because component APIs are unchanged, **no UI code is touched in Step B**.

`types/product.ts` and `types/category.ts` stay the single source of shape; API responses mirror them (`camelCase`, image as a full URL).

### 6.2 Static generation → ISR

- `app/products/[slug]/page.tsx` and `app/categories/[slug]/page.tsx`: keep `generateStaticParams` for an initial prebuild (fed from the DB once), then add `export const revalidate = 60` (ISR) so dashboard edits appear within a minute. `next.config.ts` already sets `cacheComponents: true` — verify Next 16 data-fetching rules against the local docs in `node_modules/next/dist/docs/` before writing fetch code.
- Unknown slugs: replace the client-side "not found" screen with `notFound()` → proper HTTP 404 + a small Arabic `app/not-found.tsx`. This also fixes the audit finding "unknown slugs return 200".

### 6.3 Cart safety with live prices

- `CartItem` stays `{ productId, quantity }` — **no price stored** (already the case). On checkout the server recomputes; the cart UI shows current prices (already its behavior, since `cartProducts` joins live catalog data).
- New: when the order response shows a total different from the displayed subtotal, show an Arabic notice ("تغيّر سعر بعض المنتجات أثناء الطلب") — a small cart-summary tweak, not a redesign.
- Removed/hidden products inside a saved cart: the order API returns `422` listing them; the cart UI drops the offending lines and keeps the rest (graceful degradation).

### 6.4 Availability

`is_available = false` → the existing "غير متوفر" badge + disabled add button finally become reachable (audit gap). Category pages show the product greyed rather than hiding it; out-of-stock items are excluded from new orders server-side.

### 6.5 Images

One-time upload of `public/images/products/*` and `categories/*` to the Supabase Storage public bucket (local copies stay in the repo as build-time fallback during the transition). DB rows store storage paths; the repository layer converts them to absolute `https://<ref>.supabase.co/...` URLs. `SmartImage` keeps handling empty/error fallbacks unchanged. After migration, add the Supabase storage host to `next.config.ts` `remotePatterns` and remove the unused ones. `metadataBase` moves to the production domain (env var on Vercel).

### 6.6 WhatsApp flow change

`lib/whatsapp.ts`'s role is replaced by the order-creation API: `WhatsAppOrderButton` collects a compact set of fields in the cart summary area (name, phone, address + one of the numbers from `/api/settings`), POSTs to `/api/orders`, receives `whatsappUrl`, and opens it. The number picker's two hard-coded entries disappear (numbers come from settings). Nothing else about the cart UI changes; RTL and layout untouched.

### 6.7 Compatibility issues identified now (fix before/during migration)

1. `CartContext` imports the static catalog directly → move all catalog lookups into `product-repository` (Step A).
2. Unknown-slug 200s → `notFound()` (Step B).
3. `category-scroll.tsx` uses a wrapping grid with `overflow-x-auto` + drag handlers that don't actually scroll (audit #5) → switch to a `flex overflow-x-auto` row or drop the arrows (independent small fix, shippable any time).
4. Undefined `scrollbar-hide` class → use `.no-scrollbar` from `globals.css`.
5. Dead code: `data/promotions.ts`, `data/collections.ts`, `getFeatured`, `@base-ui/react`, unused UI primitives — delete only after the migration, with owner approval (out of backend scope).

---

## 7. Security & Reliability (minimum viable set)

1. **No privileged keys in the browser.** The service-role key and database URL exist only in Vercel server env vars (`SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`). The anon key is used nowhere client-side, so it grants the storefront nothing.
2. **Server-side price authority.** Orders accept `{ productId, quantity }` only; every total is computed at write time. Client-sent money values are ignored entirely.
3. **RLS on all tables:** `anon`/`public` = read-only on visible catalog rows, no writes; order insertion happens exclusively through the service-role Route Handler (not via open PostgREST); `service_role` = full. Even a leaked anon key cannot modify data.
4. **Order input validation:** name/phone/address format checks and length bounds (schema CHECKs backstop them), quantity caps, unknown-ID rejection; per-phone throttle (max N open orders per hour) against abuse/scraping.
5. **Settings writes owner-gated** (Supabase Auth + RLS role check). Until then, the owner edits via the dashboard, which is auditable.
6. **Secrets handling:** all credentials in Vercel env vars, never in the repo; `.env*` stays git-ignored.
7. **Integrity:** orders + items in one Postgres transaction; `order_number` from a sequence with a unique constraint backstop.
8. **Backups:** weekly SQL export habit on Free tier (documented owner task); automated daily backups once on Pro.

---

## 8. Deployment Architecture & Costs

```
Browser (Egypt) ──HTTPS──> Vercel (frontend + Route Handlers, Node runtime)
                                 │  service-role key (server env only)
                                 ▼
                        Supabase (eu-central-1, Frankfurt)
                        ├── Postgres 17   (500 MB free)
                        ├── Storage       (1 GB free, public-images bucket)
                        ├── Auth          (for later admin)
                        └── PostgREST     (used by the Supabase Dashboard/tooling)
```

**Environment variables (Vercel):** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_BASE_URL` (production domain). That is the complete set for the storefront.

**Free-tier budget check (initial state):**

| Resource | Usage estimate | Free limit | Headroom |
|---|---|---|---|
| Postgres storage | ~5–20 MB (catalog + thousands of orders) | 500 MB | ~25× |
| Image storage | ~65 images ≈ 30–60 MB | 1 GB | ~15–30× |
| API bandwidth | 10 k customers/mo × ~100 KB pages + few API calls | 5 GB egress | ample early on |
| Vercel function invocations | page renders + order POSTs | Hobby quota (verify current value at deploy time) | ample |

**Cost trajectory:**

- **Today → thousands of monthly visitors:** $0/mo (Supabase Free + Vercel Hobby), *if* the owner accepts Vercel's Hobby ToS caveat for commercial use; otherwise $20/seat Vercel Pro.
- **Growth trigger points:** DB > 500 MB, storage > 1 GB, inactivity-pause anxiety, or > 5 GB egress → Supabase Pro (~$25/mo) or Neon Launch ($19/mo + S3 for images). Expected to be years away at this catalog size.
- **No new local tooling required:** schema, seed, RLS, and storage are operable from the Supabase Dashboard (SQL editor) or the already-connected Supabase MCP in this workspace — no local Postgres or runtime installs on the owner's machine.

---

## 9. Phased Implementation Roadmap

All phases preserve the existing frontend and all Phase 1 work; each is independently deployable and testable.

### Phase 2B — Isolated Supabase foundation (~1 day)
- **Objective:** project + schema + seed + storage, zero application changes.
- **Scope:** create dedicated Supabase project (`metro-el-faisal`, `eu-central-1`); apply the DDL from §4; create `public-images` bucket + RLS policies (public read, service-role write); one-time seed of 24 categories + 40 products (IDs/slugs identical) + `store_settings` rows; upload images to Storage.
- **Dependencies:** 2A approval + owner confirmation on seed prices (or explicit "placeholder, will fix later").
- **Testing:** seed counts match `data/products.ts` (40/24); a public read of visible products returns 40; storage URLs load in a browser; RLS: anon key cannot insert/update/delete any table.
- **Completion criteria:** dashboard shows correct data; per-table counts as expected; a sample product round-trips through a read query.

### Phase 2C — Read side: frontend runs on live data (~1–2 days)
- **Objective:** catalog and settings reads come from the DB; UI identical.
- **Scope:** `lib/data/product-repository.ts` + `settings-repository.ts` (fetch-backed); `app/api/` GET routes from §5.1; `revalidate = 60` on product/category pages; `notFound()` for unknown slugs; settings-driven delivery/WhatsApp copy (replacing the duplicated strings in banner + cart summary); image URL mapping; `.env` vars on Vercel.
- **Dependencies:** 2B.
- **Testing:** homepage/cart/category/product pages render identically to the current build (same seeded data ⇒ same render); change a price in the dashboard → reflected within ~60 s; hide a product → it disappears from every section; unknown slug → HTTP 404.
- **Completion criteria:** app fully DB-driven for reads; clean build; no visual regression.

### Phase 2D — Order capture (~1–2 days)
- **Objective:** every WhatsApp order is persisted with a number and validated totals.
- **Scope:** `POST /api/orders` wiring; compact customer-fields card in the cart (name/phone/address + number picker from settings); server-built `whatsappUrl` containing `orderNumber`; `422` handling with cart cleanup; delivery-fee rule from settings (decide the values first — open question #1); owner order view via the Supabase dashboard (filter `status = 'new'`).
- **Dependencies:** 2C.
- **Testing:** place a real order → order + items visible in the dashboard; phone-regex rejection works; unavailable product rejected; a mid-flow price change shows the notice; the WhatsApp deep link decodes to the exact saved message.
- **Completion criteria:** no order exists that is only in a WhatsApp chat.

### Phase 2E — Curation & real "most requested" data (~1 day)
- **Objective:** replace the mock most-requested list; keep best-sellers owner-driven but data-driven.
- **Scope:** dashboard toggles for `is_best_seller` / `is_most_requested` (or ready SQL snippets for the owner); optional `product_events` table (`product_id, type ∈ {ordered, requested}, created_at`) fed by an add-to-cart/order beacon, later enabling automatic "top requested" ranking; homepage sections read the flags.
- **Dependencies:** 2D (event tracking needs orders).
- **Testing:** uncheck a flag → section updates within ≤ 60 s; event counts increment on real orders.
- **Completion criteria:** both sections are owner-managed in the dashboard, not hard-coded arrays.

### Phase 3 (out of scope now, noted for completeness)
Owner admin panel (Supabase Auth + minimal Next.js admin routes), enabling `stock_quantity` inventory (only if the store starts counting stock), customer-frequency and inventory-turnover analytics (`customers` + `inventory_movements` tables).

---

## 10. Risks, Assumptions, and Open Business Questions

### Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| Free-plan pause after 7 days inactivity | Low (24 h store) | monitor; occasional ping; move to Pro if it ever fires |
| No automated backups on Free | Medium | weekly SQL export habit, documented |
| Illustrative prices seeded into DB | Certain, by design | explicit "owner corrects prices" gate at the end of 2B, before launch |
| Vercel Hobby ToS for commercial use | Medium | decide now: Hobby (accept nuance) vs Pro ($20/seat) |
| Next 16 `cacheComponents` + ISR surprises | Medium | follow local docs in `node_modules/next/dist/docs/`; test revalidation before launch |
| Owner keeps editing the TypeScript catalog | Medium | after 2C the TS arrays are no longer read — announce clearly; 2E flags make curation a 1-click job |
| Customer never presses Send in WhatsApp | Inherent to the channel | order stays `new`; dashboard filter shows unconfirmed orders; owner can call |

### Assumptions

- The storefront remains **public** (no customer accounts at launch); the phone number is the customer identity.
- The delivery-fee rule is simple and threshold-based — values undecided.
- Catalog size stays in the low hundreds of products for a long time (free tier comfortable).
- The owner is comfortable with the Supabase dashboard/SQL editor for catalog edits until a custom admin exists.

### Open questions (owner decisions before implementation)

1. **Delivery fee:** below 1000 EGP — flat fee (how much?) or "fee confirmed by phone"? The schema supports both; UI copy must be fixed.
2. **Real prices:** who enters the correct prices and when (before the 2B seed or right after)?
3. **Most-requested list:** which of the current 21 IDs actually matters to you — or start the flag empty?
4. **Vercel plan:** Hobby (accept ToS nuance) or Pro?
5. **Region:** confirm `eu-central-1` (Frankfurt, lowest Egypt latency) vs `eu-west-1`.
6. **Checkout fields:** name + phone + address — acceptable, or also a "delivery time preference"?
7. **Stock tracking:** enforce `stock_quantity` now, or keep it unlimited (NULL) until Phase 3?

---

## Final Recommendation — What to Implement First

**Implement Phase 2B first, exactly as specified: a new isolated Supabase project in `eu-central-1`, the 5-table schema from §4, RLS + public image bucket, and a 1:1 seed of the existing catalog (IDs `p1`–`p40`, slugs `dairy-eggs`…) plus `store_settings`.**

Rationale, in one paragraph: 2B is pure infrastructure — it creates **no** application risk, is fully reversible, and unblocks everything else (2C's repository refactor needs the API; 2C/2D need the schema and seed). The Supabase choice over plain Neon is deliberate: one managed account covers the database, the ~65 images, and future owner login, at $0 while free-tier headroom (500 MB / 1 GB / 5 GB) exceeds realistic usage for years; its two real weaknesses (inactivity pause, no auto-backups on Free) are managed by habit, not code. Before 2B starts, the owner must answer open questions 1, 2, and 5 (fee rule, price-correctness ownership, region); the others can be resolved during 2C/2D without blocking.

**No backend resources have been created and no file has been modified. Awaiting approval to proceed with Phase 2B.**
