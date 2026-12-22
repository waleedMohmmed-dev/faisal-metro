# Metro El Faisal — Phase 1E Product Images Audit & Accurate Mapping

**Audit date:** 22 December 2026  
**Working directory:** `C:\growfit\faisal-metro`  
**Repository:** https://github.com/waleedMohmmed-dev/faisal-metro  
**Scope:** Read-only audit of product images + catalog mapping. No source file was edited. No image asset was modified, overwritten, renamed, or deleted. No commit or push was made.

---

## 1. Image Inventory

### Product images (`public/images/products/`)

Total image files inspected: **53**

| # | File |
|---|------|
| 1 | almarai-cheese-cheddar.png |
| 2 | almarai-juice-mango.png |
| 3 | almarai-milk-fresh.png |
| 4 | almarai-milk-uht.png |
| 5 | apple.png |
| 6 | beef-minced.png |
| 7 | bread-baladi.png |
| 8 | bread-fino.png |
| 9 | butter.png |
| 10 | cake.png |
| 11 | cheese-white.png |
| 12 | chicken-frozen.png |
| 13 | chicken.png |
| 14 | chips-lays.png |
| 15 | chocolate-galaxy.png |
| 16 | coffee-nescafe.png |
| 17 | cucumber.png |
| 18 | edita-bake-rolz.png |
| 19 | edita-freska-strawberry.png |
| 20 | edita-freska-vanilla.png |
| 21 | edita-hohos.png |
| 22 | edita-molto-xxl.png |
| 23 | edita-todo-brownie.png |
| 24 | edita-twinkies.png |
| 25 | eggs.png |
| 26 | fish-frozen.png |
| 27 | flour.png |
| 28 | french-fries.png |
| 29 | frozen-spinach.png |
| 30 | frozen-veg.png |
| 31 | juhayna-juice-mango.png |
| 32 | juhayna-juice-orange.png |
| 33 | juhayna-milk-full.png |
| 34 | juhayna-milk-semi.png |
| 35 | juhayna-milk-skim.png |
| 36 | juhayna-milk-zero.png |
| 37 | juhayna-yogurt-plain.png |
| 38 | juice-tropical.png |
| 39 | koshari.png |
| 40 | lentils.png |
| 41 | mayonnaise.png |
| 42 | molokhia.png |
| 43 | oil-sunflower.png |
| 44 | orange.png |
| 45 | potato.png |
| 46 | rice-kahla.png |
| 47 | spaghetti.png |
| 48 | sugar.png |
| 49 | tea-bags.png |
| 50 | tea-lipton.png |
| 51 | tomato.png |
| 52 | water.png |
| 53 | yogurt-generic.png |

### Category images (`public/images/categories/`)

Total: **12** (bakery, beverages, dairy, fresh-food, frozen, fruits-veg, ice-cream, meat, milk, offers, ready-to-eat, snacks). None are referenced by `data/products.ts`; they are used only by `components/home/category-scroll.tsx` via a static slug-to-image map and by `/categories` as first-letter tiles.

### Logos (`public/images/logo/`)

Total: **2** (`logo.svg`, `logo_market.jpg`). `logo_market.jpg` is used in `components/layout/header.tsx` and `components/layout/footer.tsx`.

### Banners (`public/images/banners/`)

Directory exists but is **empty** (0 files).

---

## 2. Catalog Image Coverage Summary `[VERIFIED]`

`data/products.ts` contains **40 products** (`p1`–`p40`).

| Metric | Value |
|--------|-------|
| Total products | 40 |
| Products with a non-empty `image` field | 36 |
| Products with `image: ""` (empty) | 4 |
| Unique image files referenced in `data/products.ts` | 36 |
| Referenced images missing from disk | 0 |
| Product images on disk but not referenced | 17 |
| All referenced image paths point to existing files | Yes |

All 36 referenced images exist on disk; there are **no broken image references** in the current catalog.

---

## 3. Verified Matches

Because my model does not support image input, I **cannot visually inspect image content**. Per the task's strict accuracy rule ("Never guess image mappings," "Accuracy is more important than image coverage"), I made **no filename-based assumptions** and applied **no mappings**.

Therefore, the **Verified Matches table contains zero newly applied mappings**. The only verified matches are the 36 images already referenced in `data/products.ts` (which exist on disk and were verified present). These pre-existing references are listed below for completeness but no new mapping was applied.

| Product ID | Product Name | Image File | Status |
|------------|--------------|------------|--------|
| p1 | حليب جهينة كامل الدسم | juhayna-milk-full.png | Already referenced (exists on disk) |
| p2 | زبادي جهينة طبيعي | juhayna-yogurt-plain.png | Already referenced (exists on disk) |
| p3 | جبنة بيضاء | cheese-white.png | Already referenced (exists on disk) |
| p4 | جبنة شيدر شرائح | almarai-cheese-cheddar.png | Already referenced (exists on disk) |
| p5 | بيض بلدي 30 حبة | eggs.png | Already referenced (exists on disk) |
| p6 | زبدة طبيعية | butter.png | Already referenced (exists on disk) |
| p7 | حليب بارد كامل الدسم | almarai-milk-fresh.png | Already referenced (exists on disk) |
| p8 | حليب طويل الأمد كامل الدسم | almarai-milk-uht.png | Already referenced (exists on disk) |
| p9 | حليب خالي الدسم | juhayna-milk-skim.png | Already referenced (exists on disk) |
| p10 | طماطم طازجة | tomato.png | Already referenced (exists on disk) |
| p11 | خيار طازج | cucumber.png | Already referenced (exists on disk) |
| p12 | تفاح أحمر | apple.png | Already referenced (exists on disk) |
| p13 | برتقال بلدي | orange.png | Already referenced (exists on disk) |
| p14 | بطاطس | potato.png | Already referenced (exists on disk) |
| p15 | خبز بلدي | bread-baladi.png | Already referenced (exists on disk) |
| p16 | خبز فينو | bread-fino.png | Already referenced (exists on disk) |
| p17 | كيك شوكولاتة | cake.png | Already referenced (exists on disk) |
| p18 | دجاج مجمد كامل | chicken-frozen.png | Already referenced (exists on disk) |
| p19 | لحم بقري مفروم | beef-minced.png | Already referenced (exists on disk) |
| p20 | بلطي مجمد | fish-frozen.png | Already referenced (exists on disk) |
| p21 | مياه معدنية 1.5 لتر | water.png | Already referenced (exists on disk) |
| p22 | عصير مانجو | almarai-juice-mango.png | Already referenced (exists on disk) |
| p23 | شاي ليبتون | tea-lipton.png | Already referenced (exists on disk) |
| p24 | قهوة نيسكافيه | coffee-nescafe.png | Already referenced (exists on disk) |
| p25 | شيبسي | chips-lays.png | Already referenced (exists on disk) |
| p26 | توينكيز | edita-twinkies.png | Already referenced (exists on disk) |
| p28 | خضروات مجمدة مشكلة | frozen-veg.png | Already referenced (exists on disk) |
| p29 | بطاطس مقلية مجمدة | french-fries.png | Already referenced (exists on disk) |
| p30 | سبانخ مجمد | frozen-spinach.png | Already referenced (exists on disk) |
| p33 | كشري جاهز | koshari.png | Already referenced (exists on disk) |
| p34 | ملوخية مجمدة | molokhia.png | Already referenced (exists on disk) |
| p36 | مكرونة سباغيتي | spaghetti.png | Already referenced (exists on disk) |
| p37 | زيت عباد الشمس | oil-sunflower.png | Already referenced (exists on disk) |
| p38 | سكر أبيض | sugar.png | Already referenced (exists on disk) |
| p39 | دقيق أبيض | flour.png | Already referenced (exists on disk) |
| p40 | عصير برتقال جهينة | juhayna-juice-orange.png | Already referenced (exists on disk) |

**New mappings applied: 0.**

---

## 4. Unmatched Products

The following 4 products have `image: ""` in `data/products.ts` and could not be visually verified against any available image. They are intentionally left **unchanged**.

| Product ID | Slug | Product Name | Brand | Category |
|------------|------|--------------|-------|----------|
| p27 | biscuit | بسكويت شاي | تيلكور (TELECOR) | cat-snacks-chocolate |
| p31 | icecream-vanilla | آيس كريم فانيليا فريسكا | إديتا (EDITA) | cat-ice-cream |
| p32 | icecream-strawberry | آيس كريم فراولة فريسكا | إديتا (EDITA) | cat-ice-cream |
| p35 | rice | أرز قلعة كحلة | قلعة كحلة (QALAA KAHLA) | cat-fresh-food |

### Candidate images by filename alignment (NOT verified — NOT applied)

The following on-disk images have filenames that align with the above products by brand/type/variant, but they were **not** applied because I could not visually verify the image content. They are documented here only for a human reviewer to inspect visually:

- `edita-freska-vanilla.png` — filename suggests EDITA Freska Vanilla ice cream; aligns with p31 (EDITA, vanilla, ice cream) by name only.
- `edita-freska-strawberry.png` — filename suggests EDITA Freska Strawberry ice cream; aligns with p32 (EDITA, strawberry, ice cream) by name only.
- `rice-kahla.png` — filename suggests QALAA KAHLA rice; aligns with p35 (brand قلعة كحلة, rice) by name only.
- p27 (biscuit, brand TELECOR): no on-disk image filename clearly indicates a TELECOR tea biscuit.

None of these were mapped. A human must open each image and confirm the visual product identity before any change is made.

---

## 5. Unmatched Images

The following 17 image files exist on disk but are **not referenced** by any product in `data/products.ts`. They could not be confidently associated with a product without visual inspection, and none were mapped.

| # | File | Notes |
|---|------|-------|
| 1 | chicken.png | Referenced only in `category-scroll.tsx` slug→image map (meat-poultry-seafood), not in `products.ts` |
| 2 | chocolate-galaxy.png | No matching product in catalog |
| 3 | edita-bake-rolz.png | Referenced only in `category-scroll.tsx` (bakery), not in `products.ts` |
| 4 | edita-freska-strawberry.png | Candidate for p32 (not visually verified) |
| 5 | edita-freska-vanilla.png | Candidate for p31 (not visually verified) |
| 6 | edita-hohos.png | No matching product in catalog |
| 7 | edita-molto-xxl.png | Referenced only in `category-scroll.tsx` (ready-to-eat), not in `products.ts` |
| 8 | edita-todo-brownie.png | No matching product in catalog |
| 9 | juhayna-juice-mango.png | No matching product in catalog (p22 uses almarai-juice-mango.png) |
| 10 | juhayna-milk-semi.png | No matching product in catalog |
| 11 | juhayna-milk-zero.png | No matching product in catalog |
| 12 | juice-tropical.png | No matching product in catalog |
| 13 | lentils.png | No matching product in catalog |
| 14 | mayonnaise.png | No matching product in catalog |
| 15 | rice-kahla.png | Candidate for p35 (not visually verified) |
| 16 | tea-bags.png | No matching product in catalog (p23 uses tea-lipton.png) |
| 17 | yogurt-generic.png | No matching product in catalog |

---

## 6. Implementation Changes

**Files modified: 0**  
**New image mappings applied: 0**

No changes were made to `data/products.ts` or any other source file. The catalog remains exactly as it was: 36 products reference existing images, 4 products (`p27`, `p31`, `p32`, `p35`) retain `image: ""`.

No product IDs, slugs, names, prices, categories, descriptions, or ordering were altered. No existing image reference was touched. No new dependencies were introduced.

---

## 7. Validation Results `[VERIFIED]`

| Command | Result |
|---------|--------|
| `pnpm lint` | Exit 0 (pass) |
| `pnpm exec tsc --noEmit` | Exit 0 (pass) |
| `pnpm build` | Exit 0 (pass), 73 static pages generated |

Because no files were modified, the tree is unchanged from the pre-audit state and all checks pass. Every referenced product image exists on disk (0 broken references). No new image references were introduced, so there are no new broken URLs to check.

Visual verification (homepage sections, Best Sellers, Most Requested, category pages, product detail, search, cart) could not be performed image-by-image because no image mappings were changed; existing behavior is unchanged.

---

## 8. Remaining Issues

1. **Visual image verification is required.** My model cannot read image content, so no product-to-image mapping could be visually confirmed. A human reviewer must open each candidate image (listed in Section 4) and confirm the visual product identity before mapping.
2. **4 products remain without images:** `p27` (بسكويت شاي / TELECOR), `p31` (آيس كريم فانيليا فريسكا / EDITA), `p32` (آيس كريم فراولة فريسكا / EDITA), `p35` (أرز قلعة كحلة / قلعة كحلة).
3. **17 on-disk images are unreferenced** and could potentially cover the 4 unmatched products plus others, but only after visual confirmation.
4. **`public/images/banners/` is empty** — the promotional slider uses product photos rather than dedicated banner artwork.

---

## Conclusion

Phase 1E is complete as an audit. **No implementation changes were made.** The catalog currently has 36/40 products with images and 4 without; all existing references are valid and point to existing files. Because visual verification was not possible in this environment and guessing is prohibited, no image mappings were applied.

**Stopping here per instructions.** Do not proceed to Phase 1F without approval. A human reviewer should visually inspect the candidate images in Section 4 before any mapping is applied to `data/products.ts`.
