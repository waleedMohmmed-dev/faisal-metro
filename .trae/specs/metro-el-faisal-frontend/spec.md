# Metro El Faisal Supermarket - Product Requirements Document

## Overview
- **Summary**: Build a complete, production-ready Arabic (RTL) e-commerce frontend for "مترو الفيصل" (Metro El Faisal) supermarket, reproducing the shopping experience and layout hierarchy of the supplied mobile app screenshot while using the official Metro El Faisal brand identity (logo + sampled color palette).
- **Purpose**: Provide a modern, polished online supermarket shopping experience that is a natural digital extension of the Metro El Faisal brand.
- **Target Users**: Arabic-speaking supermarket customers in Egypt (Alexandria) shopping online for groceries and household products.

## Goals
- Reproduce the reference mobile app's shopping experience and visual hierarchy as a fully responsive website.
- Use the official Metro El Faisal logo and the exact sampled brand colors (navy #03327D, royal blue #1261B9, gray #686868, white, soft gray #F5F6F8, border gray #E7E9ED).
- Keep white as the dominant color (~70%), blue as the primary brand identity (~20%), gray as supporting (~10%).
- Deliver a complete, functional frontend shopping experience (browse, search, cart, WhatsApp order) with mock data.
- Structure the codebase for straightforward future backend integration.

## Non-Goals
- No backend, database, Supabase integration, authentication, admin dashboard/panel, server-side order processing, API integrations, payment gateways, or real inventory sync (Phase 2 only).
- No dark mode; light mode only.
- No black-dominant layouts, no purple/green/orange/unrelated promotional colors, no colorful gradients (subtle blue-gradient accents inspired by the logo only).

## Background & Context
- The workspace `c:\growfit\faisal-metro` is currently empty (greenfield).
- Two visual references were supplied: (1) the Metro El Faisal circular logo (blue/gray/white), and (2) a supermarket mobile app screenshot showing header/search, horizontal category strip, free-delivery promo banner, "تسوق حسب الفئة" category grid, and product collections.
- Tech stack is mandated: Next.js 16.4.6 (App Router), React 19, TypeScript 5.7.3 strict, Tailwind CSS 4.3.3, shadcn/ui base-nova, @base-ui/react, lucide-react, sonner, class-variance-authority, clsx, tailwind-merge, React Context (CartProvider) for state, Tajawal Google Font, @vercel/analytics, pnpm 12.3.
- Business details: Brand "مترو الفيصل – سوبر ماركت"; address "سيدي بشر، عمارة 10، مدخل مدينة فيصل، الإسكندرية."; WhatsApp 01055822824 (primary) / 01115308010 (secondary); landline 035372933; Facebook https://web.facebook.com/profile.php?id=61592495426358; working hours "خدمة 24 ساعة".

## Functional Requirements
- **FR-1**: Responsive homepage with header (logo, search bar, cart icon with live count, nav), horizontal scrollable category navigation, free-delivery promotional banner, "تسوق حسب الفئة" category grid, multiple product collection sections (best sellers, special offers, dairy, new arrivals, editor's picks, recommended), brand presentation section, and footer.
- **FR-2**: Category listing page at `/categories/[slug]` with breadcrumb, category title/description, product grid, product count, sorting controls, and add-to-cart.
- **FR-3**: Product details page at `/products/[slug]` with large image, name, price, description, quantity selector, add-to-cart, related products, and breadcrumb.
- **FR-4**: Search page at `/search` with input, results, empty state, and clear action; supports Arabic product names and queries.
- **FR-5**: Shopping cart page at `/cart` with items, images, names, unit prices, quantity controls, remove, subtotal, delivery placeholder, total, continue-shopping, and WhatsApp order button.
- **FR-6**: CartContext managing add/remove/increase/decrease, subtotal/total, live header count, and localStorage persistence across refresh.
- **FR-7**: WhatsApp ordering generates an Arabic order summary (names, quantities, unit prices, subtotal, total) and opens WhatsApp (international Egyptian format) for the user to review and send; allows choosing between the two numbers. Does not auto-send.
- **FR-8**: Centralized mock data modules (categories, products, promotions, collections, site info, contact) with realistic Egyptian supermarket products and EGP pricing; no hardcoded product data inside UI components.
- **FR-9**: Reusable product cards (image, Arabic name, brand, EGP price, optional previous price only when a real mock offer exists, add-to-cart, quantity controls when in cart, optional offer/availability badges).
- **FR-10**: Arabic-only UI (RTL document direction), Tajawal font, Arabic navigation/buttons/descriptions/empty states/notifications/validation/footer. Technical identifiers may be English.
- **FR-11**: Header and footer include the official logo (preserved, not distorted/recropped/recolored/recreated), brand info, contact links (WhatsApp, telephone, Facebook), address, working hours.

## Non-Functional Requirements
- **NFR-1**: Light mode only; white-dominant, clean, premium, trustworthy visual result.
- **NFR-2**: Mobile-first responsive (mobile primary target), adapted for tablet and desktop (3-5 column product grids on desktop); no horizontal page overflow on mobile.
- **NFR-3**: TypeScript strict mode; no `any` types; no console errors; no hydration errors; no React key warnings.
- **NFR-4**: Production build succeeds; no broken routes; no broken images (image fallbacks required).
- **NFR-5**: Proper SEO metadata with Arabic page titles; semantic HTML; correct RTL behavior including directional icons, breadcrumbs, horizontal nav, search, quantity controls, cart layout, text alignment.
- **NFR-6**: All visible interactions work (search, category nav, add to cart, quantity, cart persistence, WhatsApp message generation, navigation).
- **NFR-7**: Subtle hover states, smooth transitions, loading skeletons where useful, empty cart state, empty search state, product image fallbacks, toast notifications, accessible dialogs, active nav states, clear focus states. Avoid excessive animation/shadows/gradients.
- **NFR-8**: No fake discounts; previous price shown only when a real mock offer exists. No unrelated badge colors (use navy/gray for promotional indicators).

## Constraints
- **Technical**: Use the mandated stack exactly (Next.js 16.4.6 App Router, React 19, TS strict, Tailwind 4.3.3, shadcn/ui base-nova, @base-ui/react, lucide-react, sonner, cva, clsx, tailwind-merge, React Context, Tajawal, @vercel/analytics, pnpm 12.3). Do not install/replace dependencies without genuine need. Do not initialize Supabase.
- **Business**: Arabic-only content, RTL, light mode only, exact brand palette, white dominant, no invented business info, no invented delivery offers/fees.
- **Dependencies**: The supplied logo image must be located/used; if not present in workspace, a placeholder logo asset must be created/obtained for build success.

## Assumptions
- Product/category images will use reliable external image sources (configured in next.config remotePatterns) with an onError fallback to a branded SVG placeholder, ensuring no broken images in the build.
- Mock data will be realistic Egyptian supermarket products (dairy, eggs, rice, pasta, oil, sugar, water, juices, snacks, chocolate, cleaning, frozen, fruits/vegetables) priced in EGP.
- The supplied logo image (circular Metro El Faisal logo) will be placed under `public/images/logo/`.

## Acceptance Criteria

### AC-1: Brand identity & color system
- **Type**: `rule`
- **Given**: The website is built with the Metro El Faisal brand
- **When**: A user views any page
- **Then**: The official logo is displayed in header and footer (preserved, not distorted/recolored), and the only colors used are the approved palette (#03327D, #1261B9, #686868, #FFFFFF, #F5F6F8, #E7E9ED) plus subtle derived tints/shades for hover/disabled/active states
- **Pass Condition**: No purple, green, orange, black-dominant, or unrelated promotional colors; white is visually dominant; blue is primary brand identity; gray is supporting
- **Evidence**: Visual inspection of homepage, category, product, search, and cart pages; grep color tokens in CSS/globals

### AC-2: Homepage layout matches reference hierarchy
- **Type**: `rule`
- **Given**: A user opens `/`
- **When**: The homepage renders
- **Then**: It contains, in order: header with logo+search+cart+nav, horizontal scrollable category strip, free-delivery promo banner, "تسوق حسب الفئة" category grid, best-sellers section, special offers section, featured dairy section, additional product collections, brand presentation section, footer
- **Pass Condition**: All sections render with Arabic headings and proper spacing
- **Evidence**: Screenshot/visual check of homepage; DOM contains expected section headings

### AC-3: Category listing page
- **Type**: `rule`
- **Given**: A category slug exists in mock data
- **When**: A user navigates to `/categories/[slug]`
- **Then**: The page shows breadcrumb, category title, description, product grid, product count, and sorting controls; add-to-cart works
- **Pass Condition**: Route resolves, products for that category display, sorting changes order
- **Evidence**: Navigate to a category URL and observe correct products; sort control updates order

### AC-4: Product details page
- **Type**: `rule`
- **Given**: A product slug exists in mock data
- **When**: A user navigates to `/products/[slug]`
- **Then**: The page shows large image, name, EGP price, description, quantity selector, add-to-cart button, related products, and breadcrumb
- **Pass Condition**: Route resolves, all fields render from mock data, quantity selector updates, add-to-cart functions
- **Evidence**: Navigate to a product URL and observe details; add to cart updates cart count

### AC-5: Search functionality
- **Type**: `rule`
- **Given**: The search page at `/search`
- **When**: A user types an Arabic product name (or partial)
- **Then**: Matching products display; empty query/results show an empty state; clear action resets
- **Pass Condition**: Arabic search returns matching products; no results state shows Arabic message
- **Evidence**: Search for an existing product returns it; search for gibberish shows empty state

### AC-6: Shopping cart functionality
- **Type**: `rule`
- **Given**: A user has added products to the cart
- **When**: They open `/cart`
- **Then**: The cart lists items with image, name, unit price, quantity controls, remove button; subtotal and total calculate correctly; cart persists after page refresh (localStorage); header cart count updates live
- **Pass Condition**: Add/increase/decrease/remove all work; totals are correct arithmetic; refresh keeps cart contents
- **Evidence**: Add products, adjust quantities, refresh, verify totals and persistence

### AC-7: WhatsApp order generation
- **Type**: `rule`
- **Given**: A non-empty cart
- **When**: The user clicks the WhatsApp order button and selects a number
- **Then**: WhatsApp opens with a pre-filled Arabic message containing product names, quantities, unit prices, subtotal, and total; the message is NOT auto-sent
- **Pass Condition**: WhatsApp URL uses international Egyptian format (+20...); message content matches cart; user must manually send
- **Evidence**: Inspect the generated WhatsApp URL/message text

### AC-8: Arabic-only & RTL
- **Type**: `rule`
- **Given**: Any page on the site
- **When**: Rendered
- **Then**: Document direction is RTL (`dir="rtl"`), `lang="ar"`, all visible text is Arabic, Tajawal font applied, directional icons/breadcrumbs/nav/search/quantity/cart alignment are correct for RTL
- **Pass Condition**: `dir=rtl` and `lang=ar` on `<html>`; no English UI labels visible; text right-aligned appropriately
- **Evidence**: Inspect `<html>` attributes; visual check of pages for Arabic text and RTL alignment

### AC-9: Responsive mobile-first design
- **Type**: `rubric`
- **Dimension**: Responsive layout quality across mobile, tablet, desktop
- **Scale**: 1-5
- **Anchors**: 1 = layout broken/overflow on mobile; 3 = functional but awkward spacing/grid on some breakpoints; 5 = polished mobile-first layout with horizontal scroll category strips and carousels on mobile, 2-col grids on mobile, 3-5 col grids on desktop, no horizontal overflow
- **Pass Threshold**: >= 4
- **Evidence**: Test at 375px, 768px, 1280px widths

### AC-10: Production build success & no runtime errors
- **Type**: `rule`
- **Given**: The completed codebase
- **When**: `pnpm build` runs
- **Then**: The production build completes successfully with no TypeScript errors, no broken routes, and no broken images
- **Pass Condition**: Build exit code 0; no console errors on navigation
- **Evidence**: `pnpm build` output; browser console check

### AC-11: Reusable product card quality
- **Type**: `rubric`
- **Dimension**: Product card visual design and consistency
- **Scale**: 1-5
- **Anchors**: 1 = inconsistent/broken cards; 3 = functional but cluttered or misaligned; 5 = clean white cards with subtle gray borders, consistent image dimensions, clear Arabic names, prominent blue EGP prices, accessible add-to-cart/quantity controls, minimal clutter
- **Pass Threshold**: >= 4
- **Evidence**: Visual inspection of product cards across homepage, category, search, related products

### AC-12: Footer completeness
- **Type**: `rule`
- **Given**: Any page footer
- **When**: Rendered
- **Then**: Footer contains official logo, brand name, brand description, navigation links, main categories, WhatsApp numbers (clickable), landline (clickable), address, Facebook link (clickable), working hours; navy blue background with white text and gray secondary details
- **Pass Condition**: All business details present and clickable where applicable
- **Evidence**: Visual check of footer; links point to correct WhatsApp/tel/Facebook URLs

## Open Questions
- [ ] Logo image: the supplied logo must be placed at `public/images/logo/`. If not available in the workspace, confirm whether to use the provided image or create a branded SVG placeholder.
