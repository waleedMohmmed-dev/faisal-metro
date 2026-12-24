# Phase 3E — Admin Order Management Report

**Project:** Metro El Faisal Supermarket (`waleedMohmmed-dev/faisal-metro`)  
**Supabase project:** `metro-el-faisal` — ref `xrawolclddupqevohtbc` (Frankfurt)  
**Date:** 2026-12-24  

---

## 1. Implemented Features

- **Orders Overview (`/admin/orders`):**
  - Server-side pagination (20 orders/page), search (`order_number`, `customer_name`, `customer_phone`), status filter, date range filter (`from`, `to`), and sorting (`newest`, `oldest`, `total_desc`, `total_asc`).
  - Displays order number, customer name, phone number, creation date, product subtotal, Arabic status badge, details link, and direct WhatsApp contact action.
  - Responsive Arabic RTL layout with loading, empty, and filter-reset states.
- **Order Details (`/admin/orders/[id]`):**
  - Displays order number, creation & last-update timestamps, customer name, phone number, customer notes/address (`customer_notes`), and current status badge.
  - Displays all ordered items using the historical snapshots stored in `order_items` (`product_name`, `unit_price`, `quantity`, `line_subtotal`) and `orders.product_subtotal` — never recalculating historical totals from current product prices.
- **Order Status Management:**
  - Uses the existing `order_status` Postgres enum:
    - `pending_confirmation` → قيد التأكيد
    - `confirmed` → تم التأكيد
    - `in_preparation` → قيد التجهيز
    - `out_for_delivery` → خرج للتوصيل
    - `delivered` → مكتمل
    - `cancelled` → ملغي
  - Enforces valid forward transitions (`ALLOWED_STATUS_TRANSITIONS`) and treats `delivered` and `cancelled` as terminal states.
  - Requires explicit confirmation dialog (`تأكيد إلغاء الطلب`) before cancelling an order.
  - Updates `updated_at` timestamp and uses optimistic concurrency checking (`.eq("status", currentStatus)`) to prevent concurrent overwrites.
- **WhatsApp Integration:**
  - Generates `https://wa.me/20...` links with URL-encoded Arabic messages containing customer name, order number, and current order status.
  - Preserves existing store WhatsApp numbers in `lib/whatsapp.ts` and checkout flow (`POST /api/orders`).
- **Dashboard Integration (`/admin`):**
  - Replaced the service-role-dependent placeholder with `authorizeAdmin()` + `createSSRClient()` RLS-gated queries (`app/admin/server-actions.ts`).
  - Displays real counts for: Total Orders, Pending Confirmation, Confirmed, Completed (`delivered`), and Total Order Value (excluding `cancelled` orders).

---

## 2. Database Changes & Migrations

- **Applied live + saved to repo:** `supabase/migrations/0016_admin_orders_rls_policies.sql`
  - `admin_orders_read` (`SELECT` on `public.orders` for `authenticated` where `exists (select 1 from public.admin_users a where a.id = auth.uid())`)
  - `admin_orders_update` (`UPDATE` on `public.orders` for `authenticated` with the same `admin_users` predicate)
  - `admin_order_items_read` (`SELECT` on `public.order_items` for `authenticated` with the same `admin_users` predicate)
- No table columns or existing checkout/RPC functions (`create_order_with_items`) were altered.

---

## 3. Files Added or Modified

| File | Role |
|---|---|
| `lib/order-status.ts` | Shared `OrderStatus` types, Arabic labels, badge styles, valid transitions, and WhatsApp URL builder |
| `app/admin/orders/actions.ts` | `"use server"` actions: `adminGetOrders`, `adminGetOrderById`, `updateOrderStatus` |
| `app/admin/orders/page.tsx` | Server page reading URL searchParams for server-side filtering/pagination |
| `app/admin/orders/orders-list.tsx` | Arabic RTL orders table with filters, search, date range, sorting, pagination, and WhatsApp links |
| `app/admin/orders/[id]/page.tsx` | Server page for order details (`notFound()` when missing) |
| `app/admin/orders/[id]/order-detail-view.tsx` | Order details view, historical item snapshots table, status transitions, cancel confirmation, WhatsApp button |
| `app/admin/server-actions.ts` | Updated `getOrderStats()` to use `authorizeAdmin()` + `createSSRClient()` and real `order_status` enum values |
| `app/admin/page.tsx` | Updated dashboard overview to display real order statistics and non-cancelled total value |
| `supabase/migrations/0016_admin_orders_rls_policies.sql` | Admin-only RLS policies for `orders` and `order_items` |

---

## 4. Security & Authorization Verification

- Every server action (`adminGetOrders`, `adminGetOrderById`, `updateOrderStatus`, `getOrderStats`) calls `authorizeAdmin()` server-side.
- Service-role key is never exposed to the client and is not required by any admin order operation.
- **Anonymous REST API verification:**
  - `GET /rest/v1/orders?select=*` (publishable key, even with test order `MEF-0001` present) → `200`, `[]` (0 rows exposed).
  - `GET /rest/v1/order_items?select=*` → `200`, `[]` (0 rows exposed).
- **Unauthenticated route protection:**
  - `GET /admin/orders` → `307` redirect to `/admin/login`.
- **Authenticated non-admin check:** **NOT RUN** (no non-admin user session was created or used).

---

## 5. Verification & Test Results

| Check / Test | Status | Notes |
|---|---|---|
| `pnpm exec tsc --noEmit` | **PASS** | Exit code 0 |
| `pnpm lint` | **PASS** | Exit code 0 (0 errors, 0 warnings) |
| `pnpm build` | **PASS** | Exit code 0 — all 21 routes built (`ƒ /admin/orders`, `◐ /admin/orders/[id]`) |
| Anonymous REST `orders` & `order_items` blocked | **PASS** | Returned `[]` with test order present |
| Unauthenticated `/admin/orders` redirect | **PASS** | HTTP 307 to `/admin/login` |
| Browser E2E: Dashboard stats (`/admin`) | **PASS** | Showed `1` total, `1` pending, `70.00 ج.م` |
| Browser E2E: Orders list, search, status filter | **PASS** | `MEF-0001`, search by order#/phone, status filter worked |
| Browser E2E: Order details & snapshots | **PASS** | Displayed `حليب جهينة كامل الدسم`, `2 × 35.00 = 70.00 ج.م`, customer notes |
| Browser E2E: WhatsApp URL encoding | **PASS** | `https://wa.me/201012345678?text=...` with encoded Arabic message |
| Browser E2E: Status update (`pending_confirmation` → `confirmed`) | **PASS** | Persisted across page reload |
| Browser E2E: Cancel confirmation & terminal state (`cancelled`) | **PASS** | Modal `تأكيد إلغاء الطلب` confirmed; transitions locked |
| Browser E2E: Cancelled order excluded from total value | **PASS** | `/admin` total value updated from `70.00 ج.م` to `0.00 ج.م` |
| Test data cleanup | **PASS** | Temporary order `MEF-0001` removed; `orders: 0`, `order_items: 0` |
| Authenticated non-admin access test | **NOT RUN** | Requires separate non-admin test account/session |

---

## 6. Known Limitations & Notes

- `orders` table stores customer delivery notes/address in `customer_notes` (there is no separate `customer_address` column in the schema), so the details view displays `customer_notes` under «العنوان / ملاحظات العميل».
- No remaining manual steps are required for owner usage.
