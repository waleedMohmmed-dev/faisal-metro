# مترو الفيصل — الحالة الحالية للمشروع (Project Current State)

**تاريخ الفحص:** 25 ديسمبر 2026
**نوع المستند:** وصف مستقل للحالة الفعلية بعد قراءة الكود والفحص العملي. لا يعتمد على التقارير السابقة كدليل.
**نطاق الفحص:** الكود المصدري، المهاجرات، البيئة المحلية، REST API الخاص بـ Supabase (بمفتاح publishable فقط)، وتشغيل التطبيق محلياً واختباره في المتصفح.

---

## 1. ما هو المشروع؟

**مترو الفيصل** متجر سوبر ماركت أونلاين بالعربية (RTL) يخدم:
- **العميل:** يتصفح المنتجات والفئات، يبحث، يضيف للسلة، ثم يكمل الطلب بإدخال الاسم والهاتف والملاحظات. الطلب يُحفظ في قاعدة البيانات برقم مثل `MEF-0001`، ثم تُفتح رسالة واتساب جاهزة للمراجعة والإرسال.
- **صاحب المتجر:** يدخل لوحة تحكم `/admin` لإدارة المنتجات والفئات والطلبات وإعدادات المتجر (العنوان، الأرقام، روابط الواتساب/الفيسبوك، رسائل التوصيل) ومتابعة إحصائيات الطلبات.

**ملاحظة مهمة:** لا توجد رسوم توصيل محسوبة في النظام. نصوص "التوصيل مجاني عند 1000 جنيه" و"مدة التوصيل" معلوماتية فقط.

---

## 2. التقنيات

| المكوّن | الإصدار / الاستخدام |
|---|---|
| Next.js | 16.4.6 (App Router، Turbopack، `cacheComponents: true`، `partialPrefetching: true`) |
| React | 19.3.0 |
| TypeScript | strict، alias `@/*` |
| Tailwind CSS | 4.3.3 + `@tailwindcss/turbopack` + `tw-animate-css` |
| Supabase | `@supabase/supabase-js` 2.121.0 + `@supabase/ssr` 0.12.7 (Postgres + RLS + Auth + Storage) |
| أيقونات/واجهة | `lucide-react`، `sonner` (toast)، `class-variance-authority`، `clsx`، `tailwind-merge` |
| تحليلات | `@vercel/analytics` |
| مدير الحزم | pnpm 12.3.0 |
| الخط والاتجاه | Tajawal، `<html lang="ar" dir="rtl">`، ألوان navy/royal/soft-gray |
| الاختبارات | لا يوجد أي إطار اختبار (لا Jest/Vitest/Playwright) |

**ملاحظة Next 16:** `middleware.ts` أصبح convention مهجور (`deprecated`) ويجب تحويله إلى `proxy.ts` حسب تحذير البناء.

---

## 3. البنية المعمارية وتدفق البيانات

```
المتصفح
 ├─ Storefront (Server Components + Client Components)
 │    ← CatalogProvider  (products + categories من lib/catalog.ts)
 │    ← SettingsProvider (بيانات المتجر من lib/store-settings.ts)
 │    ← CartProvider     (السلة في localStorage["metro-el-faisal-cart"])
 │
 ├─ POST /api/orders ──► getSupabaseAdmin() [SERVICE_ROLE_KEY] ──► RPC create_order_with_items
 │                                                     └─► orders + order_items
 └─ لوحة التحكم /admin (Server Actions + SSR client بمفتاح publishable + RLS)
      └─ authorizeAdmin() ─► admin_users (auth.uid()) ─► منتجات/فئات/طلبات/إعدادات
```

### طبقة البيانات
- `lib/supabase/client.ts`: عميل عام (publishable key) للقراءات العامة، عليه RLS.
- `lib/supabase/server.ts`: عميل service-role للـ API فقط (يتطلب `SUPABASE_SERVICE_ROLE_KEY`).
- `lib/supabase/ssr.ts`: عميل SSR بجلسة الأدمن + `getAdminUser()` + `authorizeAdmin()`.
- `lib/supabase/middleware-client.ts`: عميل edge للـ middleware.
- `lib/catalog.ts`: `unstable_cache` (5 دقائق، tag `catalog`) — منتجات/فئات/الأكثر طلبًا.
- `lib/store-settings.ts`: `getPublicStoreSettings()` بـ `unstable_cache` (5 دقائق، tag `settings`) مع قيم احتياطية ثابتة.
- `lib/catalog-search.ts`: دوال نقية للبحث/العدّ/الظهور تعمل على العميل والسيرفر.
- `context/catalog-context.tsx`, `context/settings-context.tsx`, `context/cart-context.tsx`.

### المسارات (تم التحقق منها بالبناء)
- عامة: `/`, `/cart`, `/categories`, `/categories/[slug]`, `/products/[slug]`, `/search`, `/_not-found`, `/not-found`.
- API: `/api/orders` (POST).
- إدارة: `/admin`, `/admin/login`, `/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`, `/admin/categories`, `/admin/categories/new`, `/admin/categories/[id]/edit`, `/admin/orders`, `/admin/orders/[id]`, `/admin/settings`.
- البناء ينتج 21 صفحة/مسار بنجاح.

---

## 4. قاعدة البيانات (Supabase)

المشروع: `metro-el-faisal` — ref `xrawolclddupqevohtbc` (فرانكفورت).

### الجداول (من المهاجرات 0001–0017)
| الجدول | ملاحظات |
|---|---|
| `categories` | `id text PK`، `name`, `slug unique`, `description`, `image_url`, `sort_order`, `is_active`, `created_at/updated_at` |
| `products` | `id text PK` (p1..p40)، `category_id` FK ON DELETE RESTRICT، `name`, `slug unique`، `description`, `price numeric(10,2)`، `previous_price`, `brand`, `unit`, `image_url`, `is_available`, `is_best_seller`, `is_most_requested`, `is_on_sale`, `is_featured`, `is_hidden` (من 0011)، `sort_order` |
| `orders` | `id uuid`، `order_number` (`MEF-0001`...)، `customer_name` (2–80)، `customer_phone` (regex مصري)، `status` enum، `product_subtotal` (بدون رسوم توصيل)، `customer_notes`، `created_at/updated_at` |
| `order_items` | `order_id` CASCADE، `product_id` SET NULL، snapshot: `product_name`, `unit_price`, `quantity`, `line_subtotal` مع CHECK للمعادلة |
| `store_settings` | `key unique`, `value jsonb` — 7 مفاتيح عامة + `catalog_import` (غير عام) |
| `admin_users` | allow-list: `id uuid PK` = `auth.uid()`, `email unique` |

### الأهداف والوظائف
- `order_status` enum: `pending_confirmation, confirmed, in_preparation, out_for_delivery, delivered, cancelled`.
- `orders_number_seq` + `next_order_number()`.
- `set_updated_at()` + 4 triggers.
- RPC `create_order_with_items(...)` (آخر نسخة في 0014): `security definer`، يتحقق من الاسم/الهاتف/السلة، يتأكد من وجود المنتج وتوفره وعدم إخفائه، يقارن `expectedPrice` مع السعر الحالي ويرجع `PRICE_CHANGED` مع الفروقات، ثم ينشئ الطلب وعناصره بحالة `pending_confirmation`. لا يقبل أي أسعار من العميل.

### RLS (من المهاجرات)
- عام (anon/authenticated): قراءة الفئات النشطة، قراءة المنتجات غير المخفية داخل فئات نشطة (بما فيها غير المتوفر)، قراءة 7 مفاتيح إعدادات محددة.
- أدمن (authenticated + وجود صف في `admin_users`): CRUD على products، CRUD على categories، قراءة/تحديث orders، قراءة order_items، قراءة/تحديث store_settings (0017).
- storage `product-images`: كتابة/تعديل/حذف للأدمن فقط (0013)، القراءة العامة.
- `orders`/`order_items`/`admin_users`: غير قابلة للقراءة بالعام (تم التحقق منها عبر REST بمفتاح publishable).

**ما تم التحقق منه فعلياً على القاعدة الحالية (REST بمفتاح publishable):**
- `products`: 40 صف، 0 مخفي، 0 غير متوفر.
- `categories`: 24 صف، 0 غير نشط.
- `orders`: 0 صف، `order_items`: 0 صف.
- `store_settings`: 7 مفاتيح عامة فقط.
- `admin_users`: `[]` للعام.

**غير قابل للتحقق بدون صلاحيات إضافية (BLOCKED):** تاريخ المهاجرات المطبّق فعلياً، تفاصيل السياسات على القاعدة الحية، وجود أدمن/بيانات اعتماد، تسجيل الدخول.

---

## 5. الواجهة العامة (Storefront)

### الصفحة الرئيسية `app/page.tsx`
1. `Header` ثابت: شعار، بحث، أيقونة سلة بعدّاد.
2. `PromotionalSlider`: 3 شرائح تلقائية (5 ثوانٍ)، أسهم/نقاط/سحب، إيقاف عند hover/focus/touch.
3. `PromotionalBanner`: نص رسائل التوصيل من `SettingsContext`.
4. `CategoryScroll`: "تسوق حسب الفئة" (الشبكة + أسهم سحب).
5. `WhatsAppGroupBanner`: رابط الجروب من الإعدادات.
6. أقسام منتجات: الألبان (أول قسم)، الأكثر مبيعًا، الأكثر طلبًا، العروض، الأرز والمكرونة، المشروبات، السناكس، المخبوزات، اللحوم، المجمدات.
7. `HomeCartBar` شريط سفلي ثابت.
8. `Footer`: روابط، فئات، بيانات تواصل من الإعدادات.

### الصفحات
- **فئة** `/categories/[slug]`: وصف + عدد المنتجات + ترتيب (افتراضي/سعر تصاعدي/تنازلي/اسم). `offers` = المنتجات المخفضة.
- **منتج** `/products/[slug]`: صورة، اسم، ماركة، سعر/سعر سابق، وحدة، وصف، حالة التوفر، كمية، إضافة للسلة، حتى 8 منتجات ذات صلة.
- **بحث** `/search`: بحث فوري في الاسم/الماركة/الوصف/الـ slug (client-side على الكاتالوج المحمّل).
- **السلة** `/cart`: عناصر، تعديل كمية/حذف، إفراغ، ملخص، زر إتمام الطلب (مودال الاسم/الهاتف/الملاحظات)، ثم `POST /api/orders` ثم فتح واتساب.
- حالات التحميل/الفراغ/غير الموجود موجودة (not-found عام وصفحات).

---

## 6. لوحة التحكم `/admin`

- **الحماية:** `middleware.ts` يحمي `/admin` (إعادة توجيه للـ login) ويعكس `/admin/login` عند وجود جلسة؛ `app/admin/layout.tsx` يتحقق من المستخدم ومن صف `admin_users`؛ كل Server Action يستدعي `authorizeAdmin()`.
- **الرئيسية:** بطاقات (عدد المنتجات، الفئات، طلبات قيد التأكيد، الأكثر طلبًا) + ملخص الطلبات (إجمالي/قيد التأكيد/مؤكدة/مكتملة/قيمة غير الملغاة).
- **المنتجات:** جدول مع بحث/فلاتر/ترتيب/ترقيم صفحات، إضافة/تعديل/حذف مع تأكيد، رفع صورة إلى `product-images/products/...` (تحقق نوع/حجم ≤5MB)، شارات ترويجية.
- **الفئات:** جدول + بحث/فلتر/ترتيب/ترقيم، إضافة/تعديل/حذف، عند الحذف مع وجود منتجات يتم نقلها لفئة بديلة ثم الحذف (غير معاملة ذرية)، رفع صورة للفئات، منع حذف `cat-offers`.
- **الطلبات:** قائمة بترقيم صفحات سيرفر (20)، بحث برقم/اسم/هاتف، فلتر حالة، مدى تاريخ، ترتيب، صفحة تفاصيل بعناصر الطلب المحفوظة، تحديث حالة بقيود انتقالات صالحة + تحقق تزامن متفائل + تأكيد للإلغاء، رابط واتساب للعميل.
- **الإعدادات:** نموذج لـ 7 مفاتيح (عنوان، ساعات عمل، أرقام واتساب، أرضي، فيسبوك، جروب واتساب، رسائل توصيل) مع تحقق سيرفر لكل مفتاح.

---

## 7. الصور والتخزين
- صور المنتجات الحالية ملفات محلية في `public/images/products/` (53 ملفاً) ومساراتها مخزنة في `image_url`.
- صور الفئات 12 ملفاً محلياً في `public/images/categories/`.
- الرفع من لوحة التحكم يذهب إلى Supabase Storage bucket `product-images` (مجلد `products/` و`categories/`)، والـ `next.config.ts` يسمح بعرض صور من دومين Supabase.
- 4 منتجات بدون صورة (p27, p31, p32, p35) تعرض بديلاً نصياً عبر `SmartImage`.

---

## 8. الكاش والمزامنة
- الكاتالوج: `unstable_cache` (5 دقائق، tag `catalog`) + صفحات `"use cache"` + `cacheLife("minutes")` (البناء يُظهر revalidate = 1m).
- الإعدادات: `unstable_cache` (5 دقائق، tag `settings`).
- إبطال الكاش بعد تعديل المنتجات/الفئات: `updateTag("catalog")` + `refresh()` في Server Actions.
- إبطال الكاش بعد تعديل الإعدادات: `revalidatePath("/", "layout")` فقط (بدون `updateTag("settings")`) — يحتاج تحقق عملي.
- ملاحظة: إبطال الكاش بعد تعديل دفعة الأدمن لم يُختبر عملياً (لا توجد بيانات اعتماد أدمن).

---

## 9. الإعدادات والبيئة والنشر
- `.env.local` (محلي، غير متتبع في Git) يحتوي فقط: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- `.env.example` يوضح الثلاثة: الاثنان العامان + `SUPABASE_SERVICE_ROLE_KEY` (سيرفر فقط).
- **`SUPABASE_SERVICE_ROLE_KEY` غير موجود محلياً** → `POST /api/orders` يفشل بـ 500 محلياً.
- Vercel: `.vercel/project.json` موجود (projectName: `faisal-metro`) لكن لا يوجد Vercel CLI/token/رابط إنتاج معروف في هذه البيئة → **فحص النشر الفعلي وإعدادات Vercel = BLOCKED**.
- لا توجد ملفات أسرار متتبعة في Git (تم فحص `git ls-files`).

---

## 10. الملفات والمخلفات غير المستخدمة
- `data/products.ts`, `data/categories.ts`, `data/most-requested.ts`, `data/promotions.ts`, `data/collections.ts` (لم تعد مصدر البيانات؛ `data/site-info.ts` لا يزال مستخدماً للعلامة والقيم الاحتياطية).
- مكونات غير مستوردة: `components/home/brand-section.tsx`, `category-grid.tsx`, `category-navigation.tsx`, `components/ui/button.tsx`, `card.tsx`, `input.tsx`, `skeleton.tsx`.
- `@base-ui/react` معتمد لكن غير مستخدم.
- ملفات مؤقتة/تشخيصية: `test_order.json`, `test_order2.json`, `diagnostic/supabase-diagnostic.ts`.
- تقارير مراحل قديمة في الجذر (بعضها يحتوي ادعاءات غير مطابقة للحالة الحالية).
- `public/images/categories/` مستخدمة من بيانات الفئات الأولية لكن `/categories` يعرض الحرف الأول وليس الصورة.

---

## 11. حالة التشغيل الحالية (ملخص)
- `pnpm exec tsc --noEmit` → ناجح (0).
- `pnpm lint` → ناجح (0).
- `pnpm build` → ناجح (21 مسار/صفحة، مع تحذير middleware مهجور).
- الواجهة العامة تعمل وتعرض بيانات Supabase الحية (تم التحقق في المتصفح).
- إنشاء الطلب محلياً **يفشل** بسبب غياب service-role key.
- لوحة التحكم: الحماية تعمل (تحويل الزائر إلى login، رسالة خطأ لبيانات دخول خاطئة)، لكن أي عملية تتطلب جلسة أدمن صالحة **لم تُختبر** (BLOCKED).
- النشر على Vercel **لم يُفحص** (BLOCKED).
