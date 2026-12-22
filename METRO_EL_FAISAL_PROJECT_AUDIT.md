# Metro El Faisal — Phase 0 Project Audit

**Audit date:** 22 December 2026  
**Repository:** https://github.com/waleedMohmmed-dev/faisal-metro  
**Working directory:** `C:\growfit\faisal-metro`  
**Scope:** Read-only audit. No source file was edited. No dependency was installed. No commit, push, or deploy was made. This is the only file written.

**Labels used below:** `[VERIFIED]` = checked directly in files, Git, or command output during this audit. `[ASSUMPTION]` = not verified in this environment. `[RECOMMENDATION]` = proposed action, not yet done.

---

## 1. Executive Summary

Metro El Faisal is a frontend-only Arabic supermarket storefront built with Next.js 16.4.6 (App Router), React 19.3.0, TypeScript (strict), and Tailwind CSS 4.3.3. All catalog data is hardcoded in TypeScript files under `data/`. The cart lives in a single React Context and browser `localStorage`. Checkout builds an Arabic order message and opens WhatsApp (`wa.me`); nothing is persisted, numbered, or sent to a server. There is no backend, database, API route, authentication, payment, inventory, or order storage.

### Key verified findings

1. **The tree passes all checks.** `pnpm lint` exits 0, `pnpm exec tsc --noEmit` exits 0, and `pnpm build` exits 0 generating 73 static pages. `[VERIFIED]`
2. **The working tree is dirty.** 20 tracked files are modified (9 source files + 11 product images) and numerous paths are untracked, including the promo slider, WhatsApp group banner, most-requested data, category images, product images, and this report. Nothing from the current work is committed or deployable from Git yet. `[VERIFIED]`
3. **All seven requested customer-facing features are present in the working tree, with two exceptions on exact wording:**
   - Free delivery at 1000 EGP: exact message `التوصيل مجاني عند الطلب بـ 1000 جنيه` present in `components/home/promotional-banner.tsx`. `[VERIFIED]`
   - Delivery time: present but wording differs from the exact requested string `مدة التوصيل من 20 إلى 30 دقيقة`; banner uses `مدة توصيل الأوردر من 20 إلى 30 دقيقة` and cart summary uses `مدة التوصيل: 20-30 دقيقة`. `[VERIFIED]`
   - WhatsApp group: exact URL `https://chat.whatsapp.com/FZWKkRyuI0a71Jxk09dh0W?s=sw&p=i&iam=2` is in `whatsapp-group-banner.tsx` and `footer.tsx`. `[VERIFIED]`
   - Visual separation: section borders (`border-t`, `border-b`) are in place; not visually checked in a browser. `[VERIFIED]` in code only.
   - Three-banner slider below the search bar: `PromotionalSlider` rendered first in `<main>`, directly after the sticky `Header` that holds the search bar; 3 slides, auto-rotate, arrows, dots, swipe, pause on hover/focus/touch. `[VERIFIED]` in code.
   - "المنتجات الأكثر طلبًا": section exists on the homepage using mock ID list `data/most-requested.ts` (first 10 of 21 IDs). `[VERIFIED]`
   - Dairy first: dairy product section is first product section; dairy category is index 1 (after `offers`), not index 0. `[VERIFIED]`
4. **Catalog:** 40 products (`p1`–`p40`), 24 categories (12 shown + 12 empty placeholders), 53 product image files on disk, 12 category image files on disk (untracked, unused), 36/40 products have a non-empty `image`, 4/40 have `image: ""` (text fallback). `[VERIFIED]`
5. **Backend readiness: not started.** The storefront can later accept a backend without a rewrite, but it needs a data-access layer, stable IDs, order persistence, and decisions about delivery fees and WhatsApp-order capture. `[RECOMMENDATION]`

**Readiness verdict:** The frontend is **conditionally ready** for the next frontend implementation phase once the uncommitted work is reviewed and committed. It is **not ready for production deploy from the uncommitted tree**. Backend work should wait for the data and order decisions in Section 13.

---

## 2. Verified Current Project Status

### 2.1 Git state `[VERIFIED]`

| Item | Value |
|------|-------|
| Branch | `master`, tracking `origin/master` |
| HEAD | `d8a83a0` — "Serve Metro Market logo as standard JPEG" |
| Remote `origin` | `https://github.com/waleedMohmmed-dev/faisal-metro.git` (fetch + push) |
| Working tree | Dirty |
| Audit commits/pushes | None |

**Modified tracked files (20):**
- Source: `app/cart/page.tsx`, `app/page.tsx`, `components/cart/cart-summary.tsx`, `components/home/category-scroll.tsx`, `components/home/product-section.tsx`, `components/home/promotional-banner.tsx`, `components/layout/footer.tsx`, `data/categories.ts`, `data/products.ts`
- Product images: `bread-baladi.png`, `cake.png`, `coffee-nescafe.png`, `eggs.png`, `flour.png`, `frozen-veg.png`, `lentils.png`, `spaghetti.png`, `sugar.png`, `tea-bags.png`, `tomato.png`

**Untracked paths (not committed):**
- `.opengravity/` (agent tool output, should not be committed)
- `METRO_EL_FAISAL_PROJECT_AUDIT.md` (this report)
- `PHASE_1A_IMPLEMENTATION_REPORT.md`
- `components/home/promotional-slider.tsx`
- `components/home/whatsapp-group-banner.tsx`
- `data/most-requested.ts`
- `public/images/categories/` (12 PNG files)
- 16 product images: `beef-minced.png`, `bread-fino.png`, `cheese-white.png`, `chicken-frozen.png`, `chips-lays.png`, `chocolate-galaxy.png`, `fish-frozen.png`, `french-fries.png`, `frozen-spinach.png`, `juice-tropical.png`, `koshari.png`, `molokhia.png`, `oil-sunflower.png`, `rice-kahla.png`, `tea-lipton.png`, `water.png`

### 2.2 Command results `[VERIFIED]`

| Command | Result |
|---------|--------|
| `pnpm lint` | Exit 0 |
| `pnpm exec tsc --noEmit` | Exit 0 |
| `pnpm build` | Exit 0, 73 static pages generated |

Built routes: `/`, `/_not-found`, `/cart`, `/categories`, `/categories/[slug]` (24 paths), `/products/[slug]` (40 paths), `/search`.

### 2.3 Deployment configuration `[VERIFIED]`

- No `vercel.json`, no `.vercel/`, no `.env` files, no environment variables used in source.
- `@vercel/analytics` 2.0.1 is installed and `<Analytics />` is mounted in `app/layout.tsx`.
- `packageManager` is `pnpm@12.3.0`. Scripts: `dev`, `build`, `start`, `lint`.
- No CI workflow, no `middleware.ts`, no API routes, no `not-found.tsx`, `error.tsx`, or `loading.tsx`.

### 2.4 Catalog counts `[VERIFIED]`

| Metric | Value |
|--------|-------|
| Products | 40 (`p1`–`p40`) |
| Categories | 24 total: 12 shown (11 with products + `offers`), 12 empty placeholders |
| Products with non-empty image | 36 / 40 |
| Products with `image: ""` | 4 / 40 (p27 biscuit, p31 icecream-vanilla, p32 icecream-strawberry, p35 rice) |
| Product image files on disk | 53 |
| Category image files on disk | 12 (untracked, not referenced by UI) |
| `isAvailable: true` | 40 / 40 (unavailable state unreachable) |
| `isBestSeller: true` | 19 |
| `isOnSale: true` | 8 (all have `previousPrice`) |
| `isFeatured: true` | 14 (`getFeatured` is unused) |

---

## 3. Technology Stack `[VERIFIED]`

| Package | Version | Use |
|---------|---------|-----|
| `next` | 16.4.6 | App Router, Turbopack; `cacheComponents: true`, `partialPrefetching: true` |
| `react`, `react-dom` | 19.3.0 | Server and client components; `LayoutProps` type |
| `typescript` | ^5 | `strict: true`, `noEmit`, alias `@/*` |
| `tailwindcss` | 4.3.3 | CSS-first config in `app/globals.css` via `@theme inline` |
| `@tailwindcss/turbopack` | 4.3.3 | CSS loader in `next.config.ts` |
| `tw-animate-css` | 1.5.0 | Imported in `globals.css` |
| `lucide-react` | 1.94.0 | Icons |
| `sonner` | 2.0.8 | Toast notifications |
| `class-variance-authority` | 0.7.1 | `badge.tsx`, `button.tsx` variants |
| `clsx`, `tailwind-merge` | 2.1.1 / 3.7.3 | `cn()` helper |
| `@base-ui/react` | 1.10.0 | Declared but never imported |
| `@vercel/analytics` | 2.0.1 | Web analytics in root layout |
| `eslint` / `eslint-config-next` | ^9 / 16.4.6 | Flat config, core-web-vitals + TypeScript |
| `pnpm` | 12.3.0 | Package manager |

- **Font:** Tajawal via `next/font/google` (400/500/700/800/900), `--font-tajawal`.
- **Direction:** `<html lang="ar" dir="rtl">`; all UI text is Arabic; light mode only.
- **Colors:** navy `#03327D`, navy-dark `#02255E`, navy-light `#0A4A9E`, royal `#1261B9`, royal-light `#1E7AD6`, brand-gray `#686868`, soft-gray `#F5F6F8`, border-gray `#E7E9ED`.
- **Images:** all used images are local under `/public/images/`. The `remotePatterns` entries in `next.config.ts` (picsum, unsplash, flickr, wikimedia, almarai, edita) are currently unused.
- **No test framework** (no Jest, Vitest, Playwright, Testing Library, Cypress).
- **No `.env`, no `vercel.json`, no `middleware.ts`, no API routes.**

---

## 4. Project Structure `[VERIFIED]`

```
faisal-metro/
├── app/
│   ├── layout.tsx                 # RTL, Tajawal, CartProvider, Toaster, Analytics, metadata
│   ├── page.tsx                   # Homepage (server component)
│   ├── globals.css                # Tailwind v4 tokens and base styles
│   ├── cart/layout.tsx, page.tsx  # Cart page (client)
│   ├── categories/page.tsx        # All active categories (server)
│   ├── categories/[slug]/page.tsx # Server wrapper, generateStaticParams (24), metadata
│   ├── categories/[slug]/client.tsx
│   ├── products/[slug]/page.tsx   # Server wrapper, generateStaticParams (40), metadata
│   ├── products/[slug]/client.tsx
│   └── search/layout.tsx, page.tsx
├── components/
│   ├── cart/      cart-item, cart-summary, whatsapp-order-button
│   ├── home/      category-scroll, category-grid*, category-navigation*,
│   │              category-scroll, home-cart-bar, product-section,
│   │              promotional-banner, promotional-slider, whatsapp-group-banner
│   ├── layout/    header, footer
│   ├── products/  product-card, product-grid, product-quantity
│   └── ui/        badge, button*, card*, input*, skeleton*, smart-image
├── context/cart-context.tsx       # Cart state + localStorage
├── data/          products.ts, categories.ts, most-requested.ts,
│                  site-info.ts, promotions.ts*, collections.ts*
├── lib/           format-price.ts, utils.ts, whatsapp.ts
├── types/         product.ts, category.ts
├── public/images/ logo/, categories/, products/, banners/ (empty)
├── next.config.ts, eslint.config.mjs, tsconfig.json, package.json
└── docs: README.md, FRONTEND_DEMO_REPORT.md, PHASE_1A_IMPLEMENTATION_REPORT.md, this audit
```
`*` = currently not imported anywhere in the app.

### Root layout (`app/layout.tsx`)
- Loads Tajawal, sets RTL Arabic, wraps children in `CartProvider`.
- Mounts `Toaster` (top-center, RTL, navy theme) and `<Analytics />`.
- Metadata: title template `%s | مترو الفيصل`, Arabic description, `openGraph.locale = ar_EG`, `metadataBase: new URL("http://localhost:3000")` (production concern — absolute metadata URLs will be wrong in production).

### Current homepage section order (`app/page.tsx`) `[VERIFIED]`

1. `Header` (sticky: logo, search form, cart icon with live count)
2. `PromotionalSlider` — 3 slides, auto-rotate 5s
3. `PromotionalBanner` — free delivery at 1000 EGP + delivery time
4. `CategoryScroll` — "تسوق حسب الفئة"
5. `WhatsAppGroupBanner` — join group button
6. `ProductSection` "منتجات الألبان" (`cat-dairy-eggs`, `isFirst`)
7. `ProductSection` "الأكثر مبيعًا" (10 items, `getBestSellers`)
8. `ProductSection` "المنتجات الأكثر طلبًا" (10 items, `getMostRequested`)
9. `ProductSection` "عروض مترو الفيصل" (up to 10, `getOnSale`)
10. `ProductSection` "الأرز والمكرونة" (`cat-fresh-food`)
11. `ProductSection` "المشروبات والعصائر" (`cat-beverages`)
12. `ProductSection` "السناكس والحلويات" (`cat-snacks-chocolate`)
13. `ProductSection` "المخبوزات" (`cat-bakery`)
14. `ProductSection` "اللحوم والدواجن" (`cat-meat-poultry-seafood`)
15. `ProductSection` "الأطعمة المجمدة" (`cat-frozen-food`)
16. `HomeCartBar` (fixed bottom bar)
17. `Footer`

Active categories not shown as homepage product sections: `fruits-vegetables`, `milk`, `ice-cream`, `ready-to-eat`. They are reachable from `/categories` and the category strip.

### Category order (`data/categories.ts`) `[VERIFIED]`

Shown order: `offers`, `dairy-eggs`, `fruits-vegetables`, `bakery`, `meat-poultry-seafood`, `ready-to-eat`, `fresh-food`, `beverages`, `ice-cream`, `snacks-chocolate`, `milk`, `frozen-food`.

Then 12 empty placeholder categories: `health-beauty`, `cleaning`, `cooking`, `coffee-tea`, `household`, `disposable`, `canned`, `breakfast`, `kids`, `personal-care`, `protein`, `spices`. Hidden from lists, but each still has a statically generated `/categories/[slug]` page that shows an empty state.

---

## 5. Existing Features Inventory `[VERIFIED]`

Features below must keep the same behavior during future work unless a change is approved.

### 5.1 Product browsing and navigation

- Homepage is a server component that calls selectors in `data/products.ts` and renders `ProductSection`.
- `ProductSection` hides itself when empty. On mobile it shows a horizontal scroller of `w-40` cards; on `md+` it shows a 4-column grid, and a 5-column grid on `lg+`. It has an optional "عرض الكل" link.
- `ProductCard` is a client component: image with fallback, "عرض خاص" badge when on sale with previous price, "غير متوفر" badge when unavailable, name, brand, price, struck previous price, and an add button or quantity stepper if the item is already in the cart. Adding shows a Sonner toast.
- Product page (`app/products/[slug]/client.tsx`): breadcrumb, square image, name, offer badge, brand, price/previous price/unit, description, availability pill, quantity control, add button, and up to 8 related products from the same category.
- No dedicated "all products" page.

### 5.2 Category navigation

- `CategoryScroll` filters to categories with products plus `offers`, uses a static slug-to-image map (`categoryImages`) with first-product-image fallback, and links to `/categories/[slug]`.
- `/categories` lists the 12 shown categories using the first letter of the name as an icon (it does not use category images).
- `/categories/[slug]` shows breadcrumb, name, description, product count, 4 sort options (default, price ascending, price descending, name), and a product grid or empty state. `offers` uses `getOnSale()`.

### 5.3 Search and filtering

- Header search form pushes `/search?q=...`.
- `/search` is a client page inside `Suspense`. It reads `q`, calls `searchProducts(query)`, and updates the URL on submit. `searchProducts` matches name, brand, description, and slug (case-insensitive, trimmed). It does not search category names.
- Sorting exists only on category pages. There is no price filter, brand filter, or category filter on search.

### 5.4 Cart, quantity management, and localStorage

- `context/cart-context.tsx` exposes `items`, `cartProducts`, `itemCount`, `subtotal`, `total`, `addToCart`, `removeFromCart`, `increaseQuantity`, `decreaseQuantity`, `clearCart`, `getQuantity`, `isHydrated`.
- Cart is stored in `localStorage` under the key `metro-el-faisal-cart`. On load, entries are validated against the static product list; invalid entries are dropped with a console warning. Corrupt JSON clears storage. Writes happen only after hydration.
- `cartProducts` resolves product details by looking up `products` in `data/products.ts`. Prices are always taken from current static product data.
- `total` always equals `subtotal`. There is no delivery fee logic; the "free delivery at 1000 EGP" text is display only.
- `ProductQuantity` disables the minus button at quantity 1 for products in the cart; removal uses the trash button.
- `HomeCartBar` shows item count and subtotal, or a prompt when empty, and links to `/cart`.

### 5.5 WhatsApp order generation

- `lib/whatsapp.ts` builds an Arabic order message with numbered lines (`quantity × price = line total`), subtotal, and total. `buildWhatsAppUrl` returns `https://wa.me/<international>?text=<encoded message>`.
- `WhatsAppOrderButton` opens a two-number menu (01055822824 / 01115308010, international 2010...), opens the URL in a new tab, and closes the menu. The customer must still press Send in WhatsApp.
- No order is saved, numbered, or sent to a server.

### 5.6 Homepage sections and product cards

- `PromotionalSlider` slides hardcoded in the component use existing product images and link to `/categories/dairy-eggs` and `/categories`.
- `data/most-requested.ts` holds a hardcoded list of 21 product IDs; the homepage shows the first 10 (`slice(0, 10)`). A comment labels the data as illustrative mock data, disjoint from the 19 best-seller IDs.

### 5.7 Responsive layout and RTL (in code)

- Layout containers use `max-w-7xl`, `px-4`/`px-3`, and mobile-first breakpoints (`sm`, `md`, `lg`).
- Header is a flex row with shrink-resistant logo/cart and flexible search.
- Product grids: 2 columns mobile, 3 `sm`, 4 `md`, 5 `lg`; homepage sections use horizontal scroll on mobile and grids on desktop.
- Cart: single column on mobile, 3 columns (`lg`) with sticky summary.
- All directional icons use `ChevronLeft`/`ChevronRight` in RTL context; phone numbers use `dir="ltr"`.
- Mobile layout and RTL were **not visually checked** in a browser during this audit.

### 5.8 Known bugs, gaps, and limitations

1. **4 of 40 products have no image** (p27, p31, p32, p35) and show a text placeholder.
2. **All 40 products are available**, so the "غير متوفر" badge and disabled add button are unreachable.
3. **Unknown product/category slugs return HTTP 200** with a client-side "not found" screen instead of calling Next `notFound()` (HTTP 404).
4. **Product detail quantity has two meanings:** when the cart already has the item, the stepper edits the cart quantity directly, while the add button adds `selectedQty` more (and `selectedQty` is not reset). The "add" loop calls `addToCart` repeatedly.
5. **Category strip does not scroll as intended:** the container is `grid grid-cols-3/4/6` with `overflow-x-auto`. With 12 items it wraps into rows, so the arrow buttons and drag handlers have little or nothing to scroll horizontally.
6. **Undefined CSS class `scrollbar-hide`** is used in `category-scroll.tsx`. Only `.no-scrollbar` is defined in `globals.css`. Inline `scrollbarWidth: "none"` hides it in Firefox/Chrome.
7. **Category images are unused:** 12 files under `public/images/categories/` are not referenced by any component or data record. `/categories` uses a first-letter tile.
8. **`metadataBase` points to `http://localhost:3000`** in `app/layout.tsx`, which affects absolute metadata URLs in production.
9. **`CartContext` imports the static catalog directly**, which couples state logic to the current data module and must change for a backend.
10. **Search URL is not updated while typing**, only on submit; back/forward and share links work only after submit. Search does not include category names.
11. **"عرض الكل" on "الأكثر مبيعًا" and "المنتجات الأكثر طلبًا" links to `/categories`**, since there is no filtered collection route.
12. **Unused code/deps/assets:** `@base-ui/react`, `components/home/brand-section.tsx`, `category-grid.tsx`, `category-navigation.tsx`, `components/ui/button.tsx`, `card.tsx`, `input.tsx`, `skeleton.tsx`, `data/promotions.ts`, `data/collections.ts`, `getFeatured()`, `public/images/logo/logo.svg`, default create-next-app SVGs, unused `remotePatterns`, unused product image files.
13. **No environment config, tests, CI, error boundaries, custom 404, or loading skeletons.**
14. **Footer "main categories"** is `categories.slice(0, 6)`, so it depends on the current category order and includes `ready-to-eat` while omitting later categories.

---

## 6. Critical Files and Components

| Area | File | Role / notes |
|------|------|--------------|
| Homepage composition | `app/page.tsx` | Section order and data selectors |
| Root layout/metadata | `app/layout.tsx` | RTL, font, providers, `metadataBase` issue |
| Catalog data | `data/products.ts` | 40 products, selectors, `searchProducts` |
| Categories | `data/categories.ts` | 24 categories; order controls UI |
| Most requested | `data/most-requested.ts` | Mock ID list, 21 IDs, first 10 shown |
| Brand/contact info | `data/site-info.ts` | Phone numbers, address, Facebook |
| Cart state | `context/cart-context.tsx` | React Context + `localStorage` key `metro-el-faisal-cart` |
| WhatsApp message | `lib/whatsapp.ts` | Message text and `wa.me` URL |
| Header/search/cart count | `components/layout/header.tsx` | Search form, cart badge |
| Footer | `components/layout/footer.tsx` | Contact links, WhatsApp group link |
| Product card | `components/products/product-card.tsx` | Add/stepper, badges, toast |
| Product section | `components/home/product-section.tsx` | Mobile scroller / desktop grid |
| Category strip | `components/home/category-scroll.tsx` | Grid-based "scroll" and image map |
| Promo slider | `components/home/promotional-slider.tsx` | 3-slide client carousel (untracked) |
| Promo banner | `components/home/promotional-banner.tsx` | Free delivery + delivery time copy |
| WhatsApp banner | `components/home/whatsapp-group-banner.tsx` | Exact group URL, used on home + cart (untracked) |
| Cart summary | `components/cart/cart-summary.tsx` | Subtotal, delivery note, total |
| WhatsApp order button | `components/cart/whatsapp-order-button.tsx` | Number picker + open `wa.me` |
| Product detail | `app/products/[slug]/client.tsx` | Details, related items, quantity logic |
| Category detail | `app/categories/[slug]/client.tsx` | Sorting, grid, empty state |
| Search page | `app/search/page.tsx` | Client search with `Suspense` |
| Cart page | `app/cart/page.tsx` | Empty/hydrating/filled states, group banner |
| Image fallback | `components/ui/smart-image.tsx` | Next Image with text fallback on empty/error |
| Next config | `next.config.ts` | Cache Components, partial prefetching, remote patterns |

### Component dependencies `[VERIFIED]`

- `app/page.tsx` → Header, PromotionalSlider, PromotionalBanner, CategoryScroll, WhatsAppGroupBanner, ProductSection, HomeCartBar, Footer; imports data selectors.
- `ProductSection` → `ProductCard` → `useCart`, `SmartImage`, `ProductQuantity`, `Badge`, `formatPrice`, `toast`.
- `ProductGrid` → `ProductCard`; used by category, product-detail related, and search pages.
- Every page renders its own `Header` and `Footer` (not in a shared layout), except root layout which only provides providers.
- `CartProvider` is in root layout; all cart consumers read from one context.
- `WhatsAppGroupBanner` is used by homepage and cart page.
- Data modules are imported directly by both server and client components.

---

## 7. Current Data Flow `[VERIFIED]`

### Catalog

`data/products.ts` / `data/categories.ts` (static TypeScript) → server components (`app/page.tsx`, `/categories`, `generateStaticParams`, metadata) and client components (`ProductCard`, product/category clients, search). No network fetch and no runtime API.

### Cart

User action (`ProductCard` add/stepper, cart item row, product detail) → `CartContext` state → `useEffect` writes JSON `CartItem[]` to `localStorage["metro-el-faisal-cart"]` → on reload, `parseCartItems` validates IDs against static products → `cartProducts` joins IDs with static product records → `subtotal` summed in memory.

### Checkout

`WhatsAppOrderButton` → `buildOrderMessage(cartProducts, subtotal, total)` → `buildWhatsAppUrl(international, message)` → `window.open("https://wa.me/...")`. The order exists only in the WhatsApp chat. Nothing is persisted or tracked.

### Search

Header form → `/search?q=` → `useSearchParams` → `searchProducts(query)` over the in-memory array.

### Future backend seam `[RECOMMENDATION]`

All data access currently goes through plain functions in `data/*` and direct imports in components. The cleanest future integration is a data-access module (server-side repository or API client) with the same function names (`getProductsByCategory`, `getBestSellers`, `getProductBySlug`, `getMostRequested`, `searchProducts`, category getters), plus cart/order service calls. Components would keep their shapes and only the data source would change.

---

## 8. Future Feature Impact Analysis

All seven customer-facing items are already present in the uncommitted working tree. The notes below state what remains and what to watch.

| # | Feature | Relevant files | Status / remaining work | Risks |
|---|---------|----------------|-------------------------|-------|
| 1 | Free delivery at 1000 EGP text | `components/home/promotional-banner.tsx`, `components/cart/cart-summary.tsx` | Exact string present in banner; cart summary says "مجاني عند 1000 جنيه". `[VERIFIED]` | Text says free at 1000, but `total === subtotal` and no fee is ever added. Decide whether to show a delivery fee below 1000 or keep text informational. Do not change copy without approval. |
| 2 | Delivery time 20–30 minutes | `components/home/promotional-banner.tsx`, `components/cart/cart-summary.tsx` | Present but wording differs: "مدة توصيل الأوردر من 20 إلى 30 دقيقة" and "مدة التوصيل: 20-30 دقيقة". Not the exact requested string. `[VERIFIED]` | Copy consistency; avoid duplicate drifting strings (consider one constant in `data/site-info.ts`). |
| 3 | WhatsApp group link | `components/home/whatsapp-group-banner.tsx`, `components/layout/footer.tsx` | Exact URL present in both. `[VERIFIED]` | Hardcoded in two places; centralize later to avoid drift. Banner uses container queries (`@container`/`@sm:`); verify Tailwind v4 container-query support visually. |
| 4 | Visual separation between sections | `components/home/product-section.tsx`, banners, `category-scroll.tsx` | Border utilities added (`border-t` except first section; `border-b` on banners/strip). `[VERIFIED]` in code | Visual consistency was not reviewed in a browser. The first section skips the top border by design. |
| 5 | Three-banner slider under search | `components/home/promotional-slider.tsx`, `app/page.tsx` | Added and rendered first in `<main>`, after `Header` (search bar). 3 slides, a11y roles, swipe, autoplay, hover/focus/touch pause, reduced-motion transition. Build passes. `[VERIFIED]` | Uses product images, not dedicated banner artwork (`public/images/banners/` empty). Autoplay + `translateX` in RTL should be checked visually. `aria-hidden` + `inert` on inactive slides. Not tracked in Git. |
| 6 | "المنتجات الأكثر طلبًا" section | `data/most-requested.ts`, `app/page.tsx`, `product-section.tsx` | Added between "الأكثر مبيعًا" and offers, first 10 of 21 IDs. `[VERIFIED]` | Mock data only; IDs overlap with best-sellers? Comment says disjoint (best sellers 19 IDs vs most-requested 21 IDs). "عرض الكل" links to `/categories`. Not tracked in Git. |
| 7 | Dairy first | `app/page.tsx`, `data/categories.ts`, `components/layout/footer.tsx`, `components/home/category-scroll.tsx` | Dairy product section is first; dairy category is index 1 after `offers`. `[VERIFIED]` | If "first" means index 0, `offers` must move; this also changes footer "main categories" (`slice(0, 6)`) and category strip. Confirm with owner. |

### Future admin/backend features (planning only — do not build now)

| Feature | Required data | Notes |
|---------|---------------|-------|
| Most frequently ordering customers | Customer identity (phone/name), orders with timestamps, order status, customer↔order relation | Needs a customer concept; WhatsApp orders do not capture a customer record today. Privacy and consent needed for phone storage. |
| Most frequently sold and requested products | Order line items (product ID, quantity, price at time of order), order statuses (to exclude cancelled), optional "requested but unavailable" events | "Requested" differs from "sold": needs tracking of add-to-cart/WhatsApp mentions or out-of-stock requests. Product flags (`isBestSeller`) are manual, not measured. |
| Inventory turnover analysis | Starting stock, purchases/restocks, sales outflows, adjustments/waste, cost or unit cost, costing method, time period | Needs inventory movement ledger and cost data, which do not exist. Requires opening balances before reports are meaningful. |

**Suggested entities and relations `[RECOMMENDATION]`:**
- `Category` 1—* `Product`
- `Product` 1—* `OrderItem`; `Product` 1—* `InventoryMovement`
- `Customer` 1—* `Order`; `Order` 1—* `OrderItem`
- `Order` has status (`new`, `confirmed`, `preparing`, `out_for_delivery`, `delivered`, `cancelled`), channel (`whatsapp`, `web`), totals, delivery fee, address, timestamps
- `InventoryMovement` has product, type (`sale`, `restock`, `adjustment`, `waste`), quantity delta, reason, timestamp, optional reference order
- Keep `Product.id` and `slug` stable; migrate current `p1`–`p40` values so saved carts and links keep working.

---

## 9. Backend Readiness Assessment

### What is hardcoded or local today `[VERIFIED]`

- 40 products, 24 categories, brand/contact info, promotions, collections, and the most-requested ID list are all TypeScript constants.
- Cart lives only in `localStorage`; there are no user accounts.
- Order message is generated in the browser and handed to WhatsApp; no order record exists.
- Sales history, inventory, customers, order status, prices history, and delivery fees do not exist.
- Search/sort/filter run in browser memory over the static arrays.

### Required integration points `[RECOMMENDATION]`

1. **Catalog reads:** category list, category by slug, products by category, product by slug, best sellers, offers, most requested, search, featured.
2. **Cart/order writes:** create order from cart, validate price/availability server-side, return order number/status.
3. **Checkout:** decide whether to keep WhatsApp handoff, save order before opening WhatsApp, or replace with a tracked submission; send the order number in the message.
4. **Customer capture:** optional name/phone/address before checkout, with consent, or identify customers by WhatsApp phone.
5. **Admin reads:** orders, customers, top products, inventory levels, inventory movements/turnover.
6. **Auth:** separate admin authentication; storefront should stay public and simple.

### Migration challenges `[VERIFIED]` / `[RECOMMENDATION]`

- **Static generation assumes build-time data:** `generateStaticParams` prebuilds all product/category pages from constants. With a database, switch to dynamic rendering/ISR/revalidation or build-time fetching plus revalidation.
- **Direct imports:** `CartContext`, client components, and server components import `data/*` directly. Introduce a single data-access layer and keep function signatures to limit churn.
- **LocalStorage cart stores only IDs and quantities:** a DB with stable IDs prevents cart loss. Validate and map prices on the server.
- **No order identity:** WhatsApp orders have no ID; future reporting needs order creation before or alongside the WhatsApp handoff.
- **No availability/stock fields:** `isAvailable` is boolean only; no count, no inventory movement.
- **No delivery fee logic:** totals are always subtotal; business rules for 1000 EGP threshold and fees must be defined.
- **Product flags are manual:** `isBestSeller` and `isMostRequested`-style lists are editorial; analytics features need real events.
- **Metadata/SEO:** `metadataBase` must become the production URL; dynamic pages need metadata for DB-backed slugs.
- **No 404 handling:** use `notFound()` for unknown slugs so crawlers and users get the correct status.
- **Test safety net:** there are no tests, so backend integration regression risk is higher; add focused checks before changing data flow.

---

## 10. Risks and Potential Breaking Changes

| Risk | Impact | Mitigation `[RECOMMENDATION]` |
|------|--------|------------------------------|
| Uncommitted work is not on `origin/master` | Vercel deploy from Git will not include current changes | Review diff, commit in small logical commits, then deploy. Do not commit `.opengravity/` or stale reports. |
| Stale/conflicting reports in repo | Future agents may trust wrong facts | Keep this report current; mark or remove stale reports only with owner approval. |
| Hidden coupling to static catalog | Backend switch breaks many components at once | Add a data-access module before any backend work; keep types from `types/`. |
| Cart data loss or wrong prices after price changes | User sees stale/different totals | Recalculate prices server-side at checkout; keep product IDs stable; show price-change notice. |
| Unknown-slug pages return 200 | SEO and correctness issues | Use `notFound()` in server wrappers. |
| Category scroll relies on wrapping grid | Arrows/drag do not work as expected; mobile clutter | Either use a true horizontal flex row (`flex overflow-x-auto`) or keep the grid and remove misleading arrows/drag handlers. |
| Empty product images (4/40) | Poor visual quality; text fallback | Restore images or keep placeholders intentionally; verify files exist before setting paths. |
| Duplicate copy strings for delivery/WhatsApp | Drift between banner, cart, footer | Move to `data/site-info.ts` constants. |
| `metadataBase` is localhost | Wrong OpenGraph URLs in production | Set from env or production domain. |
| No 404/error/loading boundaries | Poor error UX | Add `not-found.tsx` and `error.tsx`. |
| No tests | Regressions unnoticed | Add tests around price/cart/WhatsApp message and selectors before Phase 1B/backend. |
| `@base-ui/react` unused | Unnecessary bundle or confusion | Remove only with approval; not required now. |
| `next.config.ts` flags (`cacheComponents`, `partialPrefetching`) | New Next.js behavior; data fetching with backend must respect caching rules | Read local Next docs in `node_modules/next/dist/docs/` before adding server data fetching. |

---

## 11. Recommended Phased Implementation Roadmap `[RECOMMENDATION]`

**Phase 0 — Audit (this document):** Done. No code changes made.

**Phase 1A — Current frontend polish (in progress):**
1. Review and validate the modified + untracked files in a browser (home, cart, categories, product, search; mobile/tablet/desktop; RTL).
2. Decide the two open copy/order questions: exact delivery-time string, and whether `offers` stays before dairy.
3. Fix or intentionally accept known gaps: category strip scroll behavior, unused category images, `metadataBase`, unknown-slug 404, `scrollbar-hide` class, delivery-fee logic.
4. Commit clean, logical changes and deploy a preview on Vercel.

**Phase 1B — Frontend hardening (before backend):**
1. Add a data-access layer and central config constants.
2. Add unit tests for `searchProducts`, cart reducer/validation, and `buildOrderMessage`.
3. Add `not-found.tsx`, `error.tsx`, and improve accessibility/focus states.
4. Confirm image strategy and clean unused assets only with approval.

**Phase 2 — Backend foundation:**
1. Choose database/hosting and schema (products, categories, orders, order items, customers, inventory movements).
2. Read-only catalog API/server queries with revalidation; keep storefront behavior unchanged.
3. Order creation flow integrated with WhatsApp handoff (save first, include order ID).
4. Admin authentication and minimal admin pages for catalog and orders.

**Phase 3 — Analytics features:**
1. Customer order frequency report.
2. Most sold/requested products report.
3. Inventory turnover report (needs opening stock and cost data).

---

## 12. Testing Strategy `[RECOMMENDATION]`

Current state: no test runner or test scripts `[VERIFIED]`.

**Before further UI changes (manual smoke checklist):**
- Homepage: every section renders, correct order, slider auto-rotates and pauses on hover/focus/touch, links work, WhatsApp group URL opens.
- Product: add to cart from card and detail page, quantity increase/decrease/remove, toast shows, header count and bottom cart bar update.
- Cart: refresh keeps cart; corrupt `localStorage` recovers; clear cart works; WhatsApp button opens `wa.me` with correct message and both numbers; totals match.
- Categories: `/categories`, each active category, sort options, empty placeholder category page.
- Search: header submit, direct `/search?q=...`, empty query, no-results state, Arabic normalization is not implemented (expected exact substring match).
- Responsive: 360px, 768px, 1280px widths; RTL alignment; no horizontal page overflow; mobile horizontal product scrollers.
- Build checks: `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`.

**Automated tests to add later (only if approved):**
- Unit: selectors, `searchProducts`, `parseCartItems` validation, quantity changes, `buildOrderMessage`/`buildWhatsAppUrl`.
- Component: `ProductCard` add/stepper, `CartSummary` amounts, `PromotionalSlider` navigation.
- Optional E2E: browse → add → cart → WhatsApp URL construction (do not send real messages), plus category/sort/search flows.
- After backend: API contract tests, price/availability validation at checkout, order status transitions, inventory movement integrity, report query tests.

---

## 13. Open Questions and Decisions Required

1. **Delivery fee rule:** If delivery is free at 1000 EGP, what is charged below 1000 EGP? Should `total` include a fee, or is the text informational only?
2. **Exact delivery-time copy:** Confirm the exact phrase to use and whether it should appear in one place (banner) or also in the cart summary.
3. **Dairy first:** Must `dairy-eggs` be the first category (before `offers`), or is first product section enough?
4. **Banner assets:** Should the promo slider use dedicated banner images in `public/images/banners/` instead of product photos?
5. **Most requested:** Confirm the mock product list and whether 10 items is right; should "عرض الكل" link to a filtered page?
6. **Missing product images:** Keep the text fallback for the 4 products without images, or restore/obtain images?
7. **Category strip behavior:** Keep the wrapped grid (and remove arrows/drag), or change it to a true horizontal scroller?
8. **Category images:** Use the 12 files in `public/images/categories/` in `/categories` and the strip, or remove them?
9. **Unknown slugs:** Accept client-side "not found" (HTTP 200) or switch to proper HTTP 404?
10. **Production URL:** What is the final domain for `metadataBase`?
11. **Commit scope:** Should the uncommitted changes be committed now, and should stale reports (`PHASE_1A_IMPLEMENTATION_REPORT.md`, `FRONTEND_DEMO_REPORT.md`) be kept, updated, or removed?
12. **Backend direction:** Which database/hosting will be used, and how should WhatsApp orders be captured (save first, then WhatsApp; or WhatsApp only)?
13. **Customer data/privacy:** Is capturing customer name/phone/address allowed, and how will consent and retention be handled?
14. **Inventory data:** Does the store have opening stock and cost data available for turnover analysis?

---

## Final Summary

- The storefront is a clean, working frontend-only Next.js app. `lint`, typecheck, and production build all pass right now (73 pages). `[VERIFIED]`
- All seven requested customer-facing items exist in the working tree. Two need small alignment: exact delivery-time wording, and dairy category position relative to `offers`. `[VERIFIED]`
- The working tree is dirty: 20 modified tracked files and numerous untracked paths. Nothing from the current work is committed or deployable from Git yet. `[VERIFIED]`
- Known gaps remain: 4 products without images, non-functional category strip scrolling, unused category images, localhost `metadataBase`, unknown-slug pages returning 200, display-only delivery threshold, no tests, no 404/error pages. `[VERIFIED]`
- Backend support has not started. The app can accept a backend later without a rewrite if a data-access layer, stable product IDs, order persistence, and the delivery/order decisions are defined first. `[RECOMMENDATION]`

**Confirmation:** The existing project is **conditionally ready** for the next frontend implementation phase, after browser review and committing the current work. It is **not ready for production deploy from the uncommitted tree**, and backend work should wait for the decisions in Section 13.

**No changes were made to source files, dependencies, Git configuration, or deployment. Waiting for approval before any implementation.**
