# مترو الفيصل — تقرير المرحلة 0: التحقق من الوصول والبيئة (Phase 0 Access & Environment Verification)

**التاريخ:** 25 ديسمبر 2026
**نوع المستند:** تحقق فعلي من بيئة الإنتاج والوصول وقاعدة البيانات. لا يحتوي أي قيم أسرار.
**القيد المتبع:** لم يُعدَّل أي كود، ولم تُنشأ/تُحدَّث/تُحذف أي سجلات، ولم تُطبَّق أي مهاجرات، ولم تُعدَّل إعدادات Vercel. كل استعلامات قاعدة البيانات نُفذت بـ `--read-only`.

---

## 1. ملخص تنفيذي

| البند | النتيجة |
|---|---|
| موقع الإنتاج | **VERIFIED** — `https://faisal-metro.vercel.app` |
| حالة النشر | **VERIFIED** — Ready (Production Current) |
| إعدادات Vercel | **VERIFIED (وجود فقط)** — الإنتاج مكتمل؛ Preview/Development ناقصان لمتغيرات Supabase العامة |
| اتصال Supabase | **VERIFIED** — مشروع `metro-el-faisal` (`xrawolclddupqevohtbc`) متصل ومقروء |
| تاريخ المهاجرات | **BROKEN / يحتاج مواءمة** — السجل البعيد لا يطابق أسماء/أرقام ملفات الريبو |
| مطابقة المخطط | **VERIFIED مع ثغرة** — الجداول والأعمدة والسياسات تطابق المتوقع، لكن **لا توجد سياسة INSERT على `store_settings`** |
| دخول الأدمن | **PARTIALLY VERIFIED** — صفحة الدخول تعمل وترفض البيانات الخاطئة؛ جلسة أدمن صالحة **BLOCKED** (لا بيانات اعتماد) |
| المتجر والإنتاج | **VERIFIED** — الصفحات الرئيسية تعمل ببيانات Supabase الحية |
| إنشاء طلب في الإنتاج | **NOT TESTED** — لم يُنشأ أي طلب (حسب القيد)؛ وجود مفتاح الخدمة في الإنتاج مؤكد بالاسم فقط |

---

## 2. النشر الفعلي على Vercel

### 2.1 الوصول
- Vercel CLI `69.10.0` مثبّت ومسجَّل الدخول (الحساب: `waleeddeveloper801-6813`).
- المشروع: `faisal-metro` (مطابق لـ `.vercel/project.json`).
- لا توجد ملفات أسرار مطبوعة أو منسوخة أثناء الفحص.

### 2.2 النشر الحالي
- **رابط الإنتاج (Alias):** `https://faisal-metro.vercel.app`
- **نشر الإنتاج الحالي:** `https://faisal-metro-lyk6wdl8s-waleeddeveloper801-6813.vercel.app`
- **المعرّف:** `dpl_BmcJb7FFXuX8B3U1G6185F3WZffa`
- **الحالة:** `READY` / Production (Current)
- **وقت الإنشاء:** 25 ديسمبر 2026 — 00:12:30 UTC (02:12:30 بتوقيت +02)، منذ ~4 ساعات.
- **مدة البناء:** 33 ثانية، ثم 17 ثانية بعد البناء.
- **الملاحظة:** توجد نشرات فاشلة سابقة (Status Error) قبل النشر الحالي؛ النشر الحالي ناجح.
- **الالتزام المنشور (Git SHA):** لم تُظهر بيانات `vercel inspect` أي SHA لـ Git؛ آخر commit محلي هو `f408320`. **لم يتم إثبات تطابق النشر مع آخر commit.**
- **نطاق مخصص:** لم يظهر أي نطاق مخصص؛ فقط نطاق Vercel أعلاه.

### 2.3 استجابة الإنتاج (HTTP)
| المسار | الحالة | ملاحظات |
|---|---|---|
| `/` | 200 | بيانات حية |
| `/categories` | 200 | |
| `/categories/dairy-eggs` | 200 | |
| `/products/juhayna-milk-full` | 200 | |
| `/search?q=حليب` | 200 | |
| `/cart` | 200 | |
| `/products/does-not-exist` | 200 | عرض "غير موجود" مع HTTP 200 (مشكلة معروفة) |
| `/admin` | 307 | تحويل إلى `/admin/login?redirect=%2Fadmin` |
| `/admin/login` | 200 | نموذج الدخول |
| `POST /api/orders` بجسم `{}` | 400 | `{"error":"البيانات غير مكتملة"}` — لا ينشئ طلباً |
| `GET /api/orders` | 405 | |
| `/robots.txt` | 404 | غير موجود |
| `/sitemap.xml` | 404 | غير موجود |

ردود الرؤوس: `Server: Vercel`، `Strict-Transport-Security` مفعّل، `X-Vercel-Cache: HIT` للصفحة الرئيسية.

---

## 3. متغيرات بيئة Vercel (وجود فقط — دون قيم)

تم استخدام `vercel env ls` مع بيئات محددة. **لم تُطبع القيم.**

### 3.1 Production
المتغيرات الموجودة (19 اسماً):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_URL`
- `SUPABASE_PROJECT_REF`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SECRET_KEY` (Secret)
- `SUPABASE_SERVICE_ROLE_KEY` (Secret)
- `SUPABASE_JWT_SECRET` (Secret)
- `POSTGRES_URL` (Secret)
- `POSTGRES_PRISMA_URL` (Secret)
- `POSTGRES_URL_NON_POOLING` (Secret)
- `POSTGRES_PASSWORD` (Secret)
- `POSTGRES_USER`
- `POSTGRES_HOST`
- `POSTGRES_DATABASE`
- `POSTGRES_POOLER_HOST`

**الخلاصة:** الإنتاج يحتوي على المتغيرات الثلاثة التي يحتاجها التطبيق (`NEXT_PUBLIC_SUPABASE_URL`، `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`، `SUPABASE_SERVICE_ROLE_KEY`). التطبيق يستخدم أول متغيرين في المتجر/اللوحة، والثالث في `POST /api/orders`.

### 3.2 Preview و Development
- الموجود فقط: `SUPABASE_SERVICE_ROLE_KEY`.
- **ناقص:** `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (وبقية متغيرات Supabase).
- **الأثر:** أي نشر Preview أو تشغيل Development عبر Vercel لن يستطيع قراءة البيانات/المصادقة. هذا لا يؤثر على الإنتاج الحالي.

### 3.3 البيئة المحلية (`.env.local`)
- الموجود: `NEXT_PUBLIC_SUPABASE_URL`، `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- **الناقص:** `SUPABASE_SERVICE_ROLE_KEY`.
- **الأثر:** فشل `POST /api/orders` محلياً بـ 500 (سبب مؤكد لسلوك الفحص السابق). **لم يُفترض أن هذا الخلل موجود في الإنتاج** — وجود المفتاح في الإنتاج مؤكد بالاسم، لكن إنشاء الطلب في الإنتاج لم يُختبر.
- `.env.example` يوثّق المتغيرات الثلاثة.
- لا توجد ملفات `.env*` متتبعة في Git.

### 3.4 ملاحظة على مصدر متغيرات Supabase
ظهور `POSTGRES_*` و`SUPABASE_*` معاً يوحي بأن متغيرات تكامل Supabase أُضيفت للمشروع. هذا وصف للوجود فقط، ولم تُقرأ أي قيمة.

---

## 4. اتصال Supabase ومطابقة قاعدة البيانات

### 4.1 الاتصال
- مشروع Supabase: `metro-el-faisal` — ref `xrawolclddupqevohtbc` — Central EU (Frankfurt) — تاريخ الإنشاء 2026-12-23.
- نفس الـ ref الموجود في `.env.local` وفي متغيرات Vercel (بالاسم).
- تم الاتصال عبر Supabase CLI (دور تسجيل الدخول) وتنفيذ استعلامات **قراءة فقط** (`--read-only`) بنجاح.
- REST العام (مفتاح publishable) يعمل أيضاً.

### 4.2 بيانات القاعدة الحية (قراءة فقط)
| العنصر | القيمة |
|---|---|
| `products` | 40 (0 مخفي، 0 غير متوفر) |
| `categories` | 24 (0 غير نشط) |
| `orders` | **1** |
| `order_items` | **1** |
| `store_settings` | 8 مفاتيح: `catalog_import`, `delivery_messages`, `facebook_url`, `landline`, `store_address`, `whatsapp_group_url`, `whatsapp_numbers`, `working_hours` |
| `admin_users` | **2** (كلاهما مرتبط بحساب في `auth.users`؛ الإجمالي `auth.users` = 2) |
| الطلب الموجود | `MEF-0002`، الحالة `pending_confirmation`، الإجمالي 70.00، عنصر واحد، أُنشئ 2026-12-24 04:49:20 UTC (لم تُطبع بيانات العميل) |

**تصحيح للفحص السابق:** الفحص السابق عبر REST العام أظهر `orders=0` و`admin_users=[]` لأن RLS يخفيها عن anon. القراءة الإدارية أثبتت وجود طلب واحد وحسابَي أدمن.

### 4.3 المخطط والسياسات الحية
- الجداول: `admin_users`, `categories`, `order_items`, `orders`, `products`, `store_settings` (مطابقة للمتوقع من المهاجرات).
- أعمدة رئيسية موجودة: `products.is_hidden`, `products.is_available`, `orders.status` (enum), `orders.product_subtotal`, `store_settings.key/value`.
- RLS على `store_settings`:
  - `store_settings_public_read` (SELECT لـ anon/authenticated) لمفاتيح محددة.
  - `admin_settings_read` (SELECT) — الشرط `exists admin_users where id = auth.uid()`.
  - `admin_settings_update` (UPDATE) — نفس الشرط.
  - **لا توجد سياسة INSERT.** هذا يؤكد بالدليل الحي ما رُجّح بالكود: حفظ الإعدادات عبر `.upsert()` من لوحة التحكم سيحتاج INSERT policy وقد يفشل. (لم يُختبر الحفظ فعلياً لعدم وجود جلسة أدمن، ولأن الاختبار كان سيكتب في القاعدة.)
- RLS على الجداول الأخرى: سياسات أدمن (authenticated + وجود صف في `admin_users`) موجودة للمنتجات والفئات والطلبات وقراءة عناصر الطلب؛ `admin_users_read_admin` للقراءة فقط بـ authenticated. لا توجد سياسات كتابة عامة.
- التخزين: bucket `product-images` عام، مع سياسات INSERT/UPDATE/DELETE لـ authenticated (مقيّدة بالأدمن في تعريف السياسة حسب المهاجرة).
- RPC `create_order_with_items(text,text,text,jsonb)`: موجود، `security definer`، يحتوي على فحوص `is_hidden` و`is_available` و`PRICE_CHANGED`.
  - **ملاحظة أمنية:** صلاحية التنفيذ (`EXECUTE`) ممنوحة لـ `anon` و`authenticated` مباشرةً، أي يمكن نداء الدالة بمفتاح publishable دون المرور بـ `/api/orders`. (تُعالج لاحقاً في خطة الإصلاح.)

### 4.4 تاريخ المهاجرات مقابل الريبو — **غير متطابق**
- ملفات الريبو المحلية: 17 ملفاً بأسماء `0001` … `0017`.
- سجل `supabase_migrations.schema_migrations` البعيد: 17 صفاً بتواريخ/أسماء مختلفة:
  - `20261223043149` create_catalog_and_order_tables
  - `20261223043155` enable_rls_and_policies
  - `20261223043201` seed_public_store_settings
  - `20261223044520` add_catalog_fields
  - `20261223044852` seed_initial_catalog
  - `20261223045034` seed_initial_products
  - `20261223045151` fix_most_requested_flags
  - `20261223045628` relax_product_read_policy
  - `20261223052320` create_order_with_items_rpc
  - `20261224000949` 0011_add_product_visibility_and_admin_writes
  - `20261224003504` admin_catalog_write_policies
  - `20261224003617` drop_admin_users_self_service_policies
  - `20261224005126` 0013_admin_only_storage_policies
  - `20261224005149` 0014_hide_products_from_orders
  - `20261224015353` admin_categories_insert_delete_policies
  - `20261224021105` admin_orders_rls_policies
  - `20261224035041` admin_settings_rls_policies
- نتيجة `supabase migration list --remote`: جميع الملفات المحلية `0001–0017` تظهر كغير مطبّقة، وكل الصفوف البعيدة تظهر كغير موجودة محلياً.
- الفروقات:
  1. الريبو يستخدم أرقام `0001…0017`؛ القاعدة استخدمت طوابع زمنية.
  2. `0005_seed_initial_categories.sql` يقابله بعيداً `seed_initial_catalog`.
  3. لا يوجد ملف محلي يقابل `drop_admin_users_self_service_policies`، ولا يوجد صف بعيد باسم `admin_users_table` (يبدو أن 0008 دُمجت ضمن `0011_add_product_visibility_and_admin_writes`).
- **الأثر:** لا يجوز تشغيل `supabase db push` قبل مواءمة التاريخ، وإلا سيحاول إعادة تطبيق مهاجرات قديمة. المخطط الحالي يطابق النتيجة النهائية للمهاجرات 0001–0017 عدا نقص سياسة INSERT على `store_settings`.

---

## 5. الوصول إلى لوحة التحكم

### 5.1 ما تم التحقق منه
- الحساب: يوجد **2** صف في `admin_users`، وكلاهما مرتبط بمستخدم في `auth.users` (لم تُقرأ أو تُطبع عناوين البريد).
- `GET /admin` كزائر → 307 إلى `/admin/login?redirect=%2Fadmin` على الإنتاج.
- صفحة الدخول على الإنتاج تعمل (200) وتعرض الحقول: البريد الإلكتروني وكلمة المرور وزر "تسجيل الدخول"، ورسالة "للمسؤولين فقط".
- اختبار بيانات خاطئة فقط في متصفح الإنتاج:
  - بريد: `audit-invalid@example.com` وكلمة مرور غير صحيحة.
  - طلب الشبكة: `POST https://xrawolclddupqevohtbc.supabase.co/auth/v1/token?grant_type=password` → 400.
  - الواجهة أظهرت: "البريد الإلكتروني أو كلمة المرور غير صحيحة، يرجى المحاولة مرة أخرى."
  - لم تُنشأ جلسة، وبقيت الصفحة على `/admin/login`.

### 5.2 ما لم يُتحقق منه (BLOCKED)
- تسجيل دخول أدمن صالح وإنشاء جلسة.
- فتح `/admin` كأدمن، وكل صفحات الإدارة (المنتجات، الفئات، الطلبات، الإعدادات).
- أي عملية كتابة من اللوحة، ورفع الصور، وانعكاس التغييرات على الواجهة.
- السبب: لم يقدّم صاحب المتجر بيانات اعتماد أدمن في هذه البيئة. المطلوب: تسجيل دخول فعلي عبر واجهة `/admin/login` في نفس جلسة المتصفح، أو تزويد بيانات الاعتماد بطريقة آمنة.

---

## 6. فحص المتصفح على الإنتاج

| العنصر | النتيجة | الدليل |
|---|---|---|
| الصفحة الرئيسية `/` | **VERIFIED** | العنوان "مترو الفيصل \| سوبر ماركت في الإسكندرية"، 224 رابط منتج في الصفحة (تكرار عبر الأقسام)، 28 رابط فئة، أقسام: الألبان، الأكثر مبيعًا، الأكثر طلبًا، العروض، الأرز والمكرونة، المشروبات، السناكس، المخبوزات، اللحوم، المجمدات، شريط السلة والفوتر. |
| البيانات الحية | **VERIFIED** | المنتجات والأسعار والصور معروضة من Supabase. |
| روابط الواتساب في الفوتر | **BROKEN** | الروابط الفعلية: `https://wa.me/20لرقم الرئيسي` و`https://wa.me/20لرقم الثانوي` (الخلل موجود في الإنتاج، وليس محلياً فقط). |
| التوصيل المجاني ومدة التوصيل | **VERIFIED** | يظهران في الشريط العلوي من الإعدادات. |
| `/admin` → `/admin/login` | **VERIFIED** | تحويل 307 على الإنتاج. |
| نموذج الدخول على الإنتاج | **VERIFIED** | 200، ويعمل مع Supabase Auth ويرفض البيانات الخاطئة برسالة عربية. |
| لوحة التحكم بعد الدخول | **BLOCKED** | لا توجد جلسة أدمن. |
| الجوال (375px) على الإنتاج | **لم يُختبر في هذه المرحلة** | سبق التحقق منه محلياً فقط. |

---

## 7. العوائق والإجراء المطلوب لكل عائق

| # | العائق | التصنيف | الإجراء المطلوب بالضبط |
|---|---|---|---|
| B-1 | لا توجد بيانات اعتماد أدمن | **BLOCKED** | صاحب المتجر يسجّل الدخول بنفسه عبر `https://faisal-metro.vercel.app/admin/login` في جلسة المتصفح المشتركة، أو يزوّدنا ببيانات الاعتماد عبر طريقة آمنة. بدونها لا يمكن اختبار أي صفحة إدارية أو عملية كتابة. |
| B-2 | سجل المهاجرات البعيد لا يطابق ملفات الريبو (0001–0017 مقابل 17 طابعاً زمنياً) | **BROKEN / يحتاج قرار** | قبل أي مهاجرة جديدة: مواءمة تاريخ المهاجرات (مثلاً إعادة تسمية/توحيد الملفات لتطابق السجل البعيد أو إعادة تأسيس الـ baseline). **لا يُنفَّذ الآن**؛ يحتاج موافقة صريحة لأنه يعدّل ملفات مهاجرات/سجل. |
| B-3 | لا توجد سياسة INSERT على `store_settings` | **مؤكد بالدليل الحي** | إصلاح في المرحلة 4 عبر مهاجرة جديدة تضيف سياسة INSERT للأدمن (بعد حل B-2). لم تُختبر عملية الحفظ بعد. |
| B-4 | متغيرات Supabase العامة غير موجودة في Preview وDevelopment على Vercel | **ناقص** | إضافة `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` لبيئتي Preview وDevelopment من إعدادات Vercel (لم تُعدّل في هذه المرحلة). لازم فقط لاختبار Preview. |
| B-5 | `SUPABASE_SERVICE_ROLE_KEY` غير موجود في `.env.local` | **ناقص محلي** | إضافة المفتاح إلى `.env.local` محلياً إذا أردنا اختبار إنشاء الطلب محلياً. لا يؤثر على الإنتاج. |
| B-6 | إنشاء الطلب في الإنتاج لم يُختبر | **غير مُختبر** | اختبار لاحق بموافقة صريحة وخطة تنشئ طلباً ثم تُزال بياناته، أو اختبار على بيئة منفصلة. ممنوع الآن حسب قيود المرحلة 0. |
| B-7 | RPC `create_order_with_items` قابلة للتنفيذ بواسطة `anon` مباشرة | **مخاطر أمنية (ملاحظة)** | تقييد صلاحيات التنفيذ لاحقاً (Phase 1/5) حسب قرار المالك. |
| B-8 | تعذّر إثبات أن النشر الحالي يطابق آخر commit `f408320` | **تحقق ناقص** | ربط Git بالمشروع على Vercel أو مقارنة الالتزام عبر لوحة Vercel. لا يمنع اختبار الإنتاج. |
| B-9 | `/products/[...]` غير الموجود يرجع HTTP 200 بدل 404، و`robots.txt`/`sitemap.xml` غير موجودين | **ملاحظات جودة** | إصلاح في المرحلة 2 (ليست عوائق وصول). |

---

## 8. الخلاصة

- الوصول إلى Vercel والإنتاج وSupabase متاح الآن، والإنتاج يعمل ويعرض بيانات حية.
- المتغيرات المطلوبة موجودة في بيئة الإنتاج (وجود فقط). بيئتا Preview وDevelopment ناقصتان المتغيرات العامة.
- أكبر عائق وظيفي هو غياب جلسة أدمن صالحة؛ كل اختبارات لوحة التحكم تبقى BLOCKED حتى يتوفر الدخول.
- تاريخ المهاجرات غير متطابق ويجب حلّه قبل أي عمل يخص قاعدة البيانات.
- **التوقف هنا:** لم تبدأ المرحلة 1. لا يُبدأ أي إصلاح قبل موافقة صريحة.
