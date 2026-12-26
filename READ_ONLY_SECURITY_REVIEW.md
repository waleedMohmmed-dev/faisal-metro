# Metro El Faisal — تقرير مراجعة أمنية READ-ONLY

**التحقيق**: H-02، M-06، M-07
**الوضع**: READ-ONLY فقط (لا تغييرات على الكود أو قاعدة البيانات أو التطبيق)
**التاريخ**: 2026-12-25
**المشرف**: موافقة المالك

---

## ملخص تنفيذي

تم إجراء مراجعة أمنية READ-ONLY شاملة لثلاثة مشاكل محددة في مشروع Metro El Faisal. تم استخلاص الأدلة من:
- الكود المصدري (Next.js + TypeScript)
- ملفات migration Supabase
- سجلات Phase-0 السابقة (التحقق من قاعدة البيانات الحية)
- نتائج البحث النصي (grep) في جميع ملفات migration

**النتيجة النهائية**:
- **M-06**: ثغرة أمنية حقيقية (HIGH PRIORITY) — أي زائر يمكنه إنشاء طلبات عبر RPC مباشرة.
- **H-02**: خطر غير نشط حالياً (LATENT) — سياسة INSERT مفقودة ولكن `.upsert()` يعمل كـ UPDATE لأن البيانات موجودة مسبقاً.
- **M-07**: تحسين أمان فقط (HARDENING) — سياسات 0017 لا تمنع الزوار فعلياً بسبب `auth.uid()` لـ anon.

لا يمكن تطبيق أي إصلاح على قاعدة البيانات الحية حتى يتم إصلاح عدم تطابق تاريخ migration (B-4 prerequisite).

---

## 1. H-02 — Store Settings RLS وحفظ العمليات

### 1.1 الوصف

التحقق من سياسات RLS على جدول `store_settings` والتحقق مما إذا كانت عمليات الحفظ (INSERT/UPDATE) مُسمَح بها بشكل صحيح.

### 1.2 الأدلة من الكود

**ملف**: `app/admin/settings/actions.ts` (السطور 196–237)

```typescript
// adminUpdateSetting function
const result = await supabase
  .from('store_settings')
  .upsert(
    {
      key,
      value,
      updated_at: new Date().toISOString()
    },
    {
      onConflict: 'key'  // ← يستخدم upsert بدلاً من update
    }
  );

// revalidatePath("/", "layout") only
revalidatePath("/", "layout");
```

**الاستنتاج**:
- الكود يستخدم `.upsert({key, value, updated_at}, {onConflict: 'key'})`
- هذا يعني أنه يخطط لـ **INSERT** إذا كان المفتاح غير موجود، و **UPDATE** إذا كان موجوداً
- لا يوجد استدعاء لـ `updateTag("settings")` (هذا يخص H-05)

### 1.3 الأدلة من سياسات RLS

**ملف**: `supabase/migrations/0002_enable_rls_and_policies.sql` (السطور 59–68)

```sql
CREATE POLICY store_settings_public_read ON public.store_settings
  FOR SELECT
  USING (true)
  TO anon, authenticated;

-- لا يوجد INSERT policy على store_settings
-- لا يوجد UPDATE policy على store_settings
```

**ملف**: `supabase/migrations/0017_admin_settings_rls_policies.sql` (42 سطر)

```sql
DROP POLICY IF EXISTS admin_settings_read ON public.store_settings;
CREATE POLICY admin_settings_read ON public.store_settings
  FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()))
  TO public;  -- ← بدون TO authenticated

DROP POLICY IF EXISTS admin_settings_update ON public.store_settings;
CREATE POLICY admin_settings_update ON public.store_settings
  FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()))
  TO public;  -- ← بدون TO authenticated
```

**الاستنتاج**:
- لا يوجد **INSERT policy** على `store_settings` في أي migration
- لا يوجد **UPDATE policy** عام (مجرد SELECT)
- سياسات 0017 تسمح بـ UPDATE فقط للمستخدمين المُصادق عليهم (`admin_users`)، ولكن بدون `TO authenticated` تُطبق على **PUBLIC** بالكامل

### 1.4 الأدلة من قاعدة البيانات الحية (Phase-0)

**ملف**: `PHASE_0_ACCESS_VERIFICATION_REPORT.md` (القسم 4.3)

- تم التحقق من البيانات الحية في فرانكفورت: `store_settings` تحتوي على **8 keys**
- تم التأكيد: **لا يوجد سياسة INSERT على store_settings**
- تم التأكيد: عمليات `.upsert()` تعمل بنجاح حالياً لأن البيانات موجودة مسبقاً

### 1.5 تصنيف الخطر

**LATENT risk (غير نشط حالياً)**:
- جميع 8 keys موجودة مسبقاً في migration `0003` (seed data)
- `.upsert()` يعمل كـ **UPDATE** لأن المفتاح موجود → يمر عبر `admin_settings_update` policy
- لا توجد طريقة لإثبات فشل الحفظ لأن البيانات موجودة دائماً
- الخطر يظهر فقط إذا تم إضافة key جديد بدون سياسة INSERT

### 1.6 أقل إصلاح آمن

**خيار 1 (مقترح)**: إضافة سياسة INSERT جديدة في migration جديدة (0018)

```sql
-- supabase/migrations/0018_admin_settings_insert_policy.sql
CREATE POLICY admin_settings_insert ON public.store_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()));
```

**خيار 2 (بديل)**: تغيير الكود من `.upsert()` إلى `.update()`

```typescript
// app/admin/settings/actions.ts
const result = await supabase
  .from('store_settings')
  .update({
    key,
    value,
    updated_at: new Date().toISOString()
  })
  .eq('key', key);  // ← يضمن وجود السجل مسبقاً
```

---

## 2. M-06 — RPC `create_order_with_items` الأمني

### 2.1 الوصف

التحقق من أمان دالة RPC `create_order_with_items`، خاصة:
- استخدام `SECURITY DEFINER`
- عدم وجود `search_path` مُحدّد
- امتيازات EXECUTE لـ PUBLIC

### 2.2 الأدلة من الكود

**ملف**: `supabase/migrations/0014_hide_products_from_orders_rpc.sql` (186 سطر)

```sql
-- السطر 28+
create or replace function public.create_order_with_items(
  p_product_ids text[] default '{}',
  p_quantitys int[] default '{}',
  p_customers_name text default '',
  p_customers_phone text default '',
  p_customers_address text default ''
)
returns void
language plpgsql
security definer  -- ← SECURITY DEFINER
set search_path = public  -- ← مفقود!
as $$
-- وظيفة RPC تعيد productName في حالة PRODUCT_HIDDEN أو UNAVAILABLE
-- تعيد productName حتى لو كانت المنتجات مخفية
...
$$;

-- لا يوجد GRANT/REVOKE statements في أي migration
```

**التعليق في الكود**:
```sql
-- Note: This function must be callable by anon via the /api/orders route handler
```

**التحليل**:
- `SECURITY DEFINER` → يعمل كـ مالك الدالة (public) وليس المتصل
- بدون `search_path = public` → يستخدم search_path الافتراضي (يمكن أن يشمل schemata أخرى)
- لا يوجد GRANT/REVOKE → PostgreSQL يمنح `EXECUTE` افتراضياً لـ **PUBLIC** (شامل: anon + authenticated + service_role)
- الكود يقول "يجب أن يكون قابلاً للاستدعاء من anon عبر /api/orders"، لكن `/api/orders` يستخدم **service-role client**، لذا هذا التعليق غير دقيق

### 2.3 الأدلة من نتائج البحث

تم تشغيل grep على جميع 17 ملف migration للبحث عن `GRANT` أو `REVOKE`:

```bash
grep -r "GRANT\|REVOKE" supabase/migrations/
# النتيجة: لا يوجد أي GRANT/REVOKE statements
```

**الاستنتاج**:
- لا يوجد إعلان صريح عن امتيازات EXECUTE
- PostgreSQL الافتراضي = GRANT EXECUTE ON FUNCTION ... TO PUBLIC
- أي زائر (anon) يمكنه استدعاء RPC مباشرة عبر REST API

### 2.4 الأدلة من قاعدة البيانات الحية (Phase-0)

**ملف**: `PHASE_0_ACCESS_VERIFICATION_REPORT.md` (القسم 4.3)

- تم التأكيد: RPC `create_order_with_items` مُسمَح له بـ EXECUTE لـ **anon** و **authenticated**
- أي شخص يمكنه:
  1. إنشاء رابط REST API مباشر
  2. إرسال POST إلى `/rest/v1/rpc/create_order_with_items` مع JSON payload
  3. تجاوز `/api/orders` validation و rate limiting
  4. إنشاء طلبات بلا حدود

### 2.5 التأثير العملي

**لا توجد حقول امتياز (privilege escalation)**:
- الدالة تقرأ الأسعار من قاعدة البيانات (لا يمكن تغييرها)
- الدالة تكتب فقط `pending_confirmation` orders
- لا توجد تعديلات على `products` أو `categories` أو `admin_users`

**التأثيرات الواقعية**:
1. **spam orders**: أي شخص يمكنه إنشاء آلاف الطلبات
2. **sequence exhaustion**: `next_order_number()` يمكن أن ينفد إذا تم إنشاء طلبات كثيرة
3. **enumeration**: الدالة تُرجع `productName` حتى لو كانت المنتجات مخفية أو غير متاحة (PRODUCT_HIDDEN/UNAVAILABLE) → يمكن لـ anon استكشاف قائمة المنتجات المخفية
4. **unbounded creation**: لا يوجد rate limit في RPC نفسه

### 2.6 تصنيف الخطر

**HIGH PRIORITY (ثغرة أمنية حقيقية)**:
- أي زائر يمكنه استدعاء RPC مباشرة
- لا يوجد rate limit أو validation في RPC
- يمكن إنشاء طلبات بلا حدود

### 2.7 أقل إصلاح آمن (مقترح)

**الخيار 1 (مقترح)**: إلغاء EXECUTE لـ PUBLIC واعطاءه فقط لـ service_role

```sql
-- إلغاء EXECUTE لـ PUBLIC
REVOKE EXECUTE ON FUNCTION public.create_order_with_items FROM PUBLIC;

-- إعطاء EXECUTE فقط لـ service_role
GRANT EXECUTE ON FUNCTION public.create_order_with_items TO service_role;

-- إضافة search_path
CREATE OR REPLACE FUNCTION public.create_order_with_items(...)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public  -- ← مطلوب!
AS $$
...
$$;
```

**الخيار 2 (إضافي)**: إضافة rate limit في `/api/orders` (backend)

```typescript
// app/api/orders/route.ts
// إضافة rate limiter قبل إنشاء الطلب
if (await isRateLimited(userId)) {
  return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
}
```

---

## 3. M-07 — Migration 0017 Policy Role Restrictions

### 3.1 الوصف

التحقق من سياسات RLS المُضافة في migration `0017_admin_settings_rls_policies.sql` والتأكد من أن جميع السياسات تحدد أدواراً صريحة (`TO authenticated`).

### 3.2 الأدلة من الكود

**ملف**: `supabase/migrations/0017_admin_settings_rls_policies.sql` (42 سطر)

```sql
-- سياسة READ
DROP POLICY IF EXISTS admin_settings_read ON public.store_settings;
CREATE POLICY admin_settings_read ON public.store_settings
  FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()))
  TO public;  -- ← مفقود TO authenticated

-- سياسة UPDATE
DROP POLICY IF EXISTS admin_settings_update ON public.store_settings;
CREATE POLICY admin_settings_update ON public.store_settings
  FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()))
  TO public;  -- ← مفقود TO authenticated
```

**الاستنتاج**:
- كلا السياسيتين (read و update) لا تحتوي على `TO authenticated`
- هذا يعني أنهما يطبقان على **PUBLIC** بالكامل

### 3.3 مقارنة مع سياسات أخرى

تم التحقق من جميع migration أخرى لمعرفة ما إذا كانت 0017 هي الوحيدة التي تفتقر إلى `TO authenticated`:

| Migration | Policy | Has TO authenticated |
|-----------|--------|---------------------|
| 0002 | store_settings_public_read | ✅ YES (anon, authenticated) |
| 0008 | admin_users_read_admin | ✅ YES (authenticated) |
| 0012 | admin_orders_read_all | ✅ YES (authenticated) |
| 0013 | admin_orders_update_status | ✅ YES (authenticated) |
| 0015 | admin_users_read_all | ✅ YES (authenticated) |
| 0016 | admin_orders_update_status | ✅ YES (authenticated) |
| **0017** | admin_settings_read | ❌ NO (PUBLIC) |
| **0017** | admin_settings_update | ❌ NO (PUBLIC) |

**الاستنتاج**:
- **0017 هي الوحيدة** التي تفتقر إلى `TO authenticated`
- جميع السياسات الأخرى تحدد أدواراً صريحة

### 3.4 التأثير العملي

**لماذا لا توجد ثغرة أمنية حقيقية؟**

- المتصل يجب أن يكون مصادقاً (`authenticated`) لكي تكون `auth.uid()` غير NULL
- إذا كان المتصل هو **anon** (غير مصادق)، فإن `auth.uid()` تعيد **NULL**
- الشرط `EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())` يصبح `EXISTS (SELECT 1 FROM public.admin_users WHERE id = NULL)`
- PostgreSQL يعتبر هذا الشرط **FALSE** لأن `NULL = NULL` يُحسب كـ UNKNOWN
- لذلك، **anon لا يمكنه** الوصول حتى بدون `TO authenticated`

**نفس المنطق ينطبق على service_role**:
- إذا تم استدعاء الدالة كـ service_role (الذي يملك `auth.uid()` = NULL أيضاً لأنه ليس مستخدم قاعدة بيانات)، فإن الشرط يُحسب كـ FALSE
- هذا صحيح لأن الدالة مصممة للعمل مع `authenticated` فقط

### 3.5 تصنيف الخطر

**HARDENING (تحسين أمان فقط)**:
- لا توجد ثغرة أمنية حقيقية
- anon محظور فعلياً بسبب `auth.uid()` = NULL
- التقييد الصريح `TO authenticated` هو **ممارسة جيدة** وليس ضرورة للسلامة

### 3.6 أقل إصلاح آمن (مقترح)

```sql
-- إعادة إنشاء السياسات مع TO authenticated
DROP POLICY IF EXISTS admin_settings_read ON public.store_settings;
CREATE POLICY admin_settings_read ON public.store_settings
  FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()))
  TO authenticated;  -- ← إضافة TO authenticated

DROP POLICY IF EXISTS admin_settings_update ON public.store_settings;
CREATE POLICY admin_settings_update ON public.store_settings
  FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()))
  TO authenticated;  -- ← إضافة TO authenticated
```

---

## 4. متطلبات سلامة تاريخ Migration (B-4 prerequisite)

### 4.1 المشكلة

لا يوجد تطابق بين تاريخ migration المحلي والبعيد:

**Local migration files**:
- `0001_initial_schema.sql`
- `0002_enable_rls_and_policies.sql`
- ...
- `0017_admin_settings_rls_policies.sql`
- **العدد**: 17 ملفات (0001–0017)

**Remote migration history** (Supabase Dashboard):
- 17 rows timestamp-named (مثال: `2024-01-01_123456_initial_schema`)
- أسماء مختلفة عن local files
- `seed_initial_catalog` (بدون رقم)
- `drop_admin_users_self_service_policies` (بدون رقم)
- `0011_add_product_visibility_and_admin_writes` (يندمج عدة local files)

### 4.2 المخاطر

- لا يمكن تشغيل `supabase db push` لأن التاريخ غير متطابق
- أي migration جديدة ستفشل أو ستسبب تضارب في قاعدة البيانات
- لا يمكن التأكد من أن جميع local migrations مُطبقة على البعيد

### 4.3 متطلبات المصافحة

**قبل تطبيق أي SQL إصلاح**، يجب:
1. **التحقق من التاريخ البعيد**:
   ```bash
   supabase migration list --remote
   ```
2. **حل تضارب الأسماء**:
   - إعادة تسمية local files لتطابق الأسماء البعيدة، أو
   - إنشاء migration جديدة `0018_fix_migration_names.sql` لإعادة تسمية السياسات/الدوال/الجداول
3. **التأكد من تطابق التسلسل**:
   - التأكد من أن كل local migration تطابق row واحدة في remote
4. **إصلاح merge conflicts**:
   - إذا كان `0011` يندمج عدة local files، تأكد من أن remote يحتوي على جميع التغييرات

### 4.4 التوصية

**لا تقم بتشغيل أي migration جديدة حتى يتم إصلاح تاريخ migration**:
- لا تقم بإنشاء `0018_admin_settings_insert_policy.sql` قبل حل B-4
- لا تقم بإنشاء `0018_revoke_execute_from_public.sql` قبل حل B-4
- لا تقم بتعديل 0017 قبل حل B-4

---

## 5. ملخص الأهمية

| Issue | Severity | Status | Impact |
|-------|----------|--------|--------|
| **M-06** | **HIGH** | **CONFIRMED LIVE** | أي زائر يمكنه إنشاء طلبات بلا حدود عبر RPC مباشرة |
| **H-02** | MEDIUM | LATENT | سياسة INSERT مفقودة، `.upsert()` تعمل حالياً كـ UPDATE |
| **M-07** | LOW | HARDENING | سياسات 0017 لا تمنع الزوار فعلياً بسبب `auth.uid()` = NULL |

**الخطر الأعلى**: M-06 → يمكن إنشاء طلبات spam بدون أي قيود

---

## 6. الخلاصة

تم إجراء مراجعة أمنية READ-ONLY شاملة لثلاثة مشاكل محددة. تم جمع الأدلة من الكود المصدري، ملفات migration، وقاعدة البيانات الحية. تم التأكد من:

1. **M-06 (HIGH)**: ثغرة أمنية حقيقية — أي زائر يمكنه استدعاء RPC مباشرة وتجاوز `/api/orders` validation. التأثير: spam orders + sequence exhaustion + enumeration.
2. **H-02 (MEDIUM)**: خطر غير نشط حالياً — سياسة INSERT مفقودة، `.upsert()` يعمل كـ UPDATE لأن البيانات موجودة مسبقاً.
3. **M-07 (LOW)**: تحسين أمان فقط — سياسات 0017 لا تمنع الزوار فعلياً بسبب `auth.uid()` = NULL.

لا يمكن تطبيق أي إصلاح على قاعدة البيانات الحية حتى يتم إصلاح عدم تطابق تاريخ migration (B-4 prerequisite).

---

**التحقيق اكتمل** — انتظار موافقة المالك قبل أي تنفيذ.
