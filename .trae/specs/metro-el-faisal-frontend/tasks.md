# Metro El Faisal Supermarket - Implementation Plan

## Task 1: Project scaffolding & configuration
- **Status**: `pending`
- **Priority**: high
- **Depends On**: None
- **Description**:
  - Initialize Next.js 16.4.6 App Router project with TypeScript strict, Tailwind CSS 4.3.3, shadcn/ui base-nova, @base-ui/react, lucide-react, sonner, cva, clsx, tailwind-merge, @vercel/analytics.
  - Configure `next.config.js` (remotePatterns for product images), `tsconfig.json` strict, `postcss.config.js`, `tailwind` setup.
  - Set up `app/layout.tsx` with `dir="rtl"`, `lang="ar"`, Tajawal font via `next/font/google`, global CSS with brand color tokens.
  - Create directory structure: `app/`, `components/`, `context/`, `data/`, `lib/`, `types/`, `public/images/logo,categories,products,banners`.
- **Acceptance Criteria Addressed**: AC-1, AC-8, AC-10
- **Test Requirements**:
  - `rule` TR-1.1: `pnpm build` succeeds after scaffolding; `dir="rtl"` and `lang="ar"` present on `<html>` in dev server
  - `rule` TR-1.2: `globals.css` defines the exact brand color tokens (#03327D, #1261B9, #686868, #FFFFFF, #F5F6F8, #E7E9ED) as CSS variables / Tailwind theme
- **Notes**: Use pnpm 12.3. Do not initialize Supabase.

## Task 2: Brand assets & shared UI primitives
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 1
- **Description**:
  - Place the official Metro El Faisal logo at `public/images/logo/logo.png` (use supplied image; if unavailable, create a clean branded placeholder preserving the circular blue/gray/white identity).
  - Create shared UI primitives under `components/ui/`: button, card, input, badge, skeleton, toast (sonner), dialog.
  - Create `lib/utils.ts` (cn), `lib/format-price.ts` (EGP formatting), `lib/whatsapp.ts` (build WhatsApp URL + message).
- **Acceptance Criteria Addressed**: AC-1, AC-7, AC-12
- **Test Requirements**:
  - `rule` TR-2.1: Logo renders in header/footer without distortion; build does not reference broken logo path
  - `rule` TR-2.2: `formatPrice(85)` returns Arabic/EGP-formatted string like `85.00 ج.م`; `buildWhatsAppOrder` produces a `wa.me` URL with `+20` prefix
- **Notes**: Keep logo proportions; do not recreate with text/icons.

## Task 3: Type definitions & centralized mock data
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 1
- **Description**:
  - Define types in `types/`: `product.ts`, `category.ts`, `cart.ts`.
  - Create `data/categories.ts` (12 categories matching spec: عروض, الفواكه والخضروات, المخبوزات, دواجن ولحوم ومأكولات بحرية, جاهز للأكل, منتجات الألبان والبيض, أطعمة طازجة, المشروبات, الآيس كريم, الوجبات الخفيفة والشوكولاتة, حليب, الأطعمة المجمدة) plus horizontal nav categories.
  - Create `data/products.ts` with realistic Egyptian supermarket products (dairy, eggs, rice, pasta, oil, sugar, water, juices, snacks, chocolate, cleaning, frozen, fruits/veg), each with id, slug, name, description, price, optional previousPrice (only for real mock offers), image, categoryId, brand, isFeatured, isBestSeller, isAvailable, isOnSale, unit.
  - Create `data/promotions.ts`, `data/site-info.ts` (contact, address, hours, social), `data/collections.ts` (best sellers, offers, dairy, new arrivals, picks, recommended).
- **Acceptance Criteria Addressed**: AC-1, AC-8, FR-8
- **Test Requirements**:
  - `rule` TR-3.1: All products have valid categoryId referencing an existing category; all slugs unique; no `any` types
  - `rule` TR-3.2: No product hardcoded inside UI components (grep: product objects only in `data/`)
- **Notes**: Image URLs use a reliable source (e.g., picsum seeds) with fallback; ensure no broken images per AC-10.

## Task 4: Cart context & persistence
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 3
- **Description**:
  - Create `context/cart-context.tsx` (CartProvider) with addToCart, removeFromCart, increaseQuantity, decreaseQuantity, clearCart, cart items, subtotal, total, itemCount.
  - Persist to localStorage on changes; hydrate from localStorage on mount (client-side only to avoid hydration mismatch).
  - Create `lib/cart.ts` helpers if needed.
- **Acceptance Criteria Addressed**: AC-6
- **Test Requirements**:
  - `rule` TR-4.1: Adding a product increases count and item appears; increasing/decreasing quantity updates total; removing deletes item
  - `rule` TR-4.2: After refresh, cart contents and totals are restored from localStorage
- **Notes**: Avoid hydration errors by initializing state empty and hydrating in useEffect.

## Task 5: Header & navigation
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 2, Task 4
- **Description**:
  - `components/layout/header.tsx`: logo, search bar (placeholder "ابحث في مترو الفيصل"), cart icon with live count badge, nav links, mobile nav toggle.
  - `components/layout/mobile-navigation.tsx`: mobile-friendly slide-down/sheet nav.
  - Search routes to `/search?q=...`.
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-5, AC-8
- **Test Requirements**:
  - `rule` TR-5.1: Header shows logo, search input with Arabic placeholder, cart icon with live count that updates when adding products
  - `rule` TR-5.2: Submitting search navigates to `/search?q=<query>`; mobile nav opens/closes
- **Notes**: White header with subtle gray border, blue interactive elements.

## Task 6: Footer
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 2, Task 3
- **Description**:
  - `components/layout/footer.tsx`: navy blue background, white text, gray secondary details.
  - Logo, brand name, brand description, nav links, main categories, WhatsApp links (both numbers), landline tel link, address, Facebook link, working hours.
- **Acceptance Criteria Addressed**: AC-12
- **Test Requirements**:
  - `rule` TR-6.1: Footer contains all required business details; WhatsApp links use `https://wa.me/20...`; landline uses `tel:035372933`; Facebook link present
- **Notes**: Brand description exactly as specified.

## Task 7: Horizontal category navigation & promotional banner
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 3
- **Description**:
  - `components/home/category-navigation.tsx`: horizontally scrollable categories with images/collages, Arabic labels, active state, touch-friendly.
  - `components/home/promotional-banner.tsx`: "توصيل مجاني على طلبك" with delivery truck icon, white background, navy accents, gray border.
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `rule` TR-7.1: Category strip scrolls horizontally on mobile; clicking a category navigates to `/categories/[slug]`
  - `rule` TR-7.2: Promo banner renders with Arabic text and truck icon
- **Notes**: No invented delivery fees/conditions; treat as editable mock content.

## Task 8: Category grid ("تسوق حسب الفئة")
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 3
- **Description**:
  - `components/home/category-grid.tsx`: heading "تسوق حسب الفئة", responsive grid of category cards (light gray backgrounds, representative images, Arabic titles, hover effects).
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `rule` TR-8.1: All 12 categories render as cards; clicking navigates to category page; grid is responsive (2-col mobile, more on desktop)
- **Notes**: Use category images with fallback.

## Task 9: Product card & product grid components
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 3, Task 4
- **Description**:
  - `components/products/product-card.tsx`: image (with fallback), Arabic name, brand, EGP price (blue), optional previous price (only if on offer), add-to-cart button, quantity controls when in cart, optional offer/availability badges.
  - `components/products/product-grid.tsx`: responsive grid wrapper.
  - `components/products/product-quantity.tsx`: reusable +/- quantity control.
- **Acceptance Criteria Addressed**: AC-6, AC-11
- **Test Requirements**:
  - `rule` TR-9.1: Card shows name, brand, price; add-to-cart adds product and switches to quantity controls; quantity +/- updates cart
  - `rule` TR-9.2: Previous price only renders when product.isOnSale and previousPrice exists; badge uses navy/gray only
- **Notes**: White cards, subtle gray borders, consistent image dimensions.

## Task 10: Home page assembly
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 5, Task 6, Task 7, Task 8, Task 9
- **Description**:
  - `app/page.tsx`: assemble header, horizontal category nav, promo banner, category grid, best-sellers, special offers, featured dairy, new arrivals, editor's picks, recommended, brand presentation section, footer.
  - `components/home/product-section.tsx`: reusable section with Arabic title, optional "عرض الكل", horizontal scroll on mobile, responsive grid on desktop.
  - `components/home/brand-section.tsx`: brand presentation with marketing messages and logo.
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `rule` TR-10.1: Homepage renders all required sections in order with Arabic headings
  - `rule` TR-10.2: Each product section shows products from the corresponding collection
- **Notes**: White backgrounds, blue section headings.

## Task 11: Category listing page
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 9
- **Description**:
  - `app/categories/[slug]/page.tsx`: breadcrumb, category title, description, product count, sorting controls (price asc/desc, name), product grid, add-to-cart.
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `rule` TR-11.1: Route `/categories/[slug]` resolves and shows products for that category; count matches; breadcrumb links home
  - `rule` TR-11.2: Sorting by price asc/desc and name changes product order
- **Notes**: Not-found handling for unknown slugs.

## Task 12: Product details page
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 9
- **Description**:
  - `app/products/[slug]/page.tsx`: breadcrumb, large image (with fallback), name, brand, EGP price, description, quantity selector, add-to-cart, related products (same category).
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `rule` TR-12.1: Route `/products/[slug]` resolves; all product fields render; quantity selector works; add-to-cart updates cart
  - `rule` TR-12.2: Related products section shows other products from the same category
- **Notes**: Conversion-focused layout.

## Task 13: Search page
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 9
- **Description**:
  - `app/search/page.tsx`: search input, reads `q` query param, filters products by Arabic name/brand/description, shows results grid, empty state for no results, clear action.
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `rule` TR-13.1: Searching an existing product name returns matching products; searching non-existent text shows Arabic empty state
  - `rule` TR-13.2: Clear action resets query and results
- **Notes**: Support Arabic queries; normalize Arabic for matching (e.g., alef variants if feasible).

## Task 14: Shopping cart page & WhatsApp ordering
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 4, Task 9
- **Description**:
  - `app/cart/page.tsx`: cart items (image, name, unit price, quantity controls, remove), subtotal, delivery info placeholder, total, continue-shopping button, WhatsApp order button.
  - `components/cart/cart-item.tsx`, `cart-summary.tsx`, `whatsapp-order-button.tsx`.
  - WhatsApp order button generates Arabic summary and opens WhatsApp (lets user choose number); does not auto-send.
- **Acceptance Criteria Addressed**: AC-6, AC-7
- **Test Requirements**:
  - `rule` TR-14.1: Cart items render with correct totals; remove works; subtotal+total arithmetic correct
  - `rule` TR-14.2: WhatsApp button opens `wa.me` URL with Arabic message containing names, quantities, unit prices, subtotal, total; user must send manually
- **Notes**: Empty cart state with continue-shopping CTA.

## Task 15: Global layout, toasts, SEO & accessibility polish
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 5, Task 6, Task 10
- **Description**:
  - Wrap app with Toaster (sonner), CartProvider in `app/layout.tsx`.
  - Add Arabic metadata/titles per page.
  - Add toast notifications on add-to-cart.
  - Ensure focus states, accessible labels, RTL directional icons.
- **Acceptance Criteria Addressed**: AC-6, AC-8, AC-10
- **Test Requirements**:
  - `rule` TR-15.1: Adding to cart shows an Arabic toast notification; no hydration/console errors
  - `rule` TR-15.2: Each page has an Arabic `<title>` and meta description
- **Notes**: Avoid excessive animations.

## Task 16: Responsive testing & final build verification
- **Status**: `pending`
- **Priority**: high
- **Depends On**: All prior tasks
- **Description**:
  - Test mobile (375px), tablet (768px), desktop (1280px) layouts.
  - Run `pnpm build`, fix any TS/build errors.
  - Verify no broken images, no console errors, all routes work, cart persists, WhatsApp message correct.
- **Acceptance Criteria Addressed**: AC-9, AC-10
- **Test Requirements**:
  - `rule` TR-16.1: `pnpm build` exits 0 with no errors
  - `rubric` TR-16.2: Responsive quality; scale 1-5; anchors 1=broken/overflow, 3=functional but awkward, 5=polished mobile-first with no overflow and proper grids; threshold >= 4; evidence: screenshots at 375/768/1280
- **Notes**: Fix all visual/interaction problems found.
