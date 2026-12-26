# Metro El Faisal — خطة إصلاح آمنة (مثال SQL فقط)

**الهدف**: إصلاح مشاكل أمنية مع الحفاظ على سلامة التطبيق والقاعدة البيانات.

**المعايير**:
- لا تغييرات على الكود المصدري أو قاعدة البيانات الحية إلا بعد موافقة المالك
- الحفاظ على الوظائف الحالية
- إجراءات التحقق والتراجع مُضمنة
- متطلبات المصافحة مُحددة

---

## 1. متطلبات المصافحة (B-4 prerequisite)

**قبل تطبيق أي إصلاح**، يجب:
1. **التحقق من تاريخ migration البعيد**:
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

**الإجراء**:
- لا تقم بتشغيل `supabase db push` أو أي migration جديدة حتى يتم حل B-4

---

## 2. إصلاح M-06 (ثغرة أمنية حقيقية)

**المشكلة**: `create_order_with_items` يمكن استدعاؤها مباشرة من قبل الزوار

**الإصلاح المطلوب**:
1. إلغاء امتيازات PUBLIC
2. إضافة `search_path = public`
3. إضافة rate limit (اختياري)

**مثال SQL (مقترح)**:

```sql
-- 1. إلغاء EXECUTE لـ PUBLIC
REVOKE EXECUTE ON FUNCTION public.create_order_with_items FROM PUBLIC;

-- 2. إعطاء EXECUTE فقط لـ service_role
GRANT EXECUTE ON FUNCTION public.create_order_with_items TO service_role;

-- 3. إضافة search_path
CREATE OR REPLACE FUNCTION public.create_order_with_items(
  p_product_ids text[] default '{}',
  p_quantitys int[] default '{}',
  p_customers_name text default '',
  p_customers_phone text default '',
  p_customers_address text default ''
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public  -- ← إضافة هذا السطر
AS $$
  -- دالة RPC مع الحفاظ على منطقها
  -- (لا تغيير في الكود الداخلي)
  ...
$$;
```

**التحقق**:
- التحقق من أن RPC لا يُسمَح له لـ PUBLIC بعد الإصلاح
- التحقق من أن `search_path` يُطبق
- التحقق من أن rate limit موجود في `/api/orders` (backend)

**التراجع**:
- إذا فشل الإصلاح، إعادة GRANT لـ PUBLIC
- إعادة تعديل `search_path` إلى إجمالي

---

## 3. إصلاح H-02 (خطر غير نشط)

**المشكلة**: لا توجد سياسة INSERT على `store_settings`

**الإصلاح المطلوب**:
1. إضافة سياسة INSERT جديدة (أو تحويل الكود)

**خيار 1 (مقترح): إضافة سياسة INSERT جديدة**

```sql
-- supabase/migrations/0018_admin_settings_insert_policy.sql
CREATE POLICY admin_settings_insert ON public.store_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid()));
```

**التحقق**:
- التحقق من أن السياسة مُطبقة على قاعدة البيانات الحية
- التحقق من أن `.upsert()` يعمل بنجاح مع key جديدة
- التحقق من أن anon لا يمكنه إضافة key جديدة

**التراجع**:
- إذا فشل الإصلاح، إلغاء السياسة

**خيار 2 (بديل): تغيير الكود**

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

**التحقق**:
- التحقق من أن الكود يعمل بنجاح مع key موجودة
- التحقق من أن anon لا يمكنه إضافة key جديدة

---

## 4. إصلاح M-07 (تحسين أمان)

**المشكلة**: سياسات 0017 تفتقر إلى `TO authenticated`

**الإصلاح المطلوب**:
1. إعادة إنشاء السياسات مع `TO authenticated`

**مثال SQL (مقترح)**:

```sql
-- supabase/migrations/0018_admin_settings_read_update_policy.sql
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

**التحقق**:
- التحقق من أن السياسات مُطبقة
- التحقق من أن anon محظور
- التحقق من أن authenticated يمكن الوصول

**التراجع**:
- إذا فشل الإصلاح، إعادة السياسة الأصلية

---

## 5. خطوات التنفيذ

1. **مصافحة التاريخ**:
   - حل تضارب الأسماء (B-4 prerequisite)
   - التأكد من تطابق التسلسل

2. **إنشاء migrations جديدة**:
   - `0018_revoke_execute_from_public.sql` (M-06)
   - `0018_admin_settings_insert_policy.sql` (H-02 - خيار 1)
   - `0018_admin_settings_read_update_policy.sql` (M-07)

3. **تثبيت migration**:
   ```bash
   supabase migration plan
   supabase migration apply
   ```

4. **تحقق**:
   - التحقق من أن جميع السياسات مُطبقة
   - التحقق من أن RPC لا يُسمَح له لـ PUBLIC
   - التحقق من أن `.upsert()` يعمل بنجاح

5. **ملاحظات**:
   - لا يمكن تنفيذ أي migration قبل حل B-4
   - لا يمكن إجراء أي تغييرات على قاعدة البيانات الحية إلا بعد موافقة المالك

---

## 6. إجمالي الإصلاحات

| Issue | إصلاح | ملف migration | متطلبات المصافحة |
|-------|--------|---------------|-------------------|
| **M-06** | إلغاء PUBLIC EXECUTE | `0018_revoke_execute_from_public.sql` | ✅ |
| **H-02** | سياسة INSERT (خيار 1) | `0018_admin_settings_insert_policy.sql` | ✅ |
| **M-07** | إعادة إنشاء سياسات | `0018_admin_settings_read_update_policy.sql` | ✅ |

**الخلاصة**:
- M-06: ثغرة أمنية حقيقية (HIGH PRIORITY) - يجب إصلاحها
- H-02: خطر غير نشط (LATENT) - إصلاح توصي به
- M-07: تحسين أمان (HARDENING) - توصية

**المطلوب**:
- موافقة المالك قبل تطبيق أي migration
- التحقق من أن جميع الإصلاحات تؤثر على القاعدة البيانات الحية كما هو متوقع

---

**الخطة مُضمنة** — انتظار موافقة المالك قبل التنفيذ.