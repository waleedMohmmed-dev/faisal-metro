# مترو الفيصل — مصفوفة مواءمة المشاكل (Issues Reconciliation Matrix)

**التاريخ:** 25 ديسمبر 2026
**القاعدة:** كل سطر = بند من جدول `PROJECT_ISSUES_AND_ROADMAP.md` (§1). الحالة تُحدَّد **بالكود/البيئة الحالي** لا بما قالته التقارير السابقة.
**قيم الحالة المسموحة (قيمة واحدة لكل سطر):** `FIXED_AND_VERIFIED` · `FIXED_IN_CODE_NOT_RUNTIME_VERIFIED` · `STILL_PRESENT` · `PARTIALLY_FIXED` · `STALE_FINDING` · `BLOCKED` · `NOT_APPLICABLE`.

> [!NOTE]
> عدّ البندوف في الأصل **25 سطر** (C-01 ×1، H-01..H-06 ×6، M-01..M-13 ×13، L-01..L-05 ×5). رقم «27» في المهمة تقريبي؛ هذه المصفوفة تغطي **كل الأسطر الموجودة فعلياً** دون تجاوز أو نقص.

---

## المصفوفة

| ID | الوصف الأصلي (مختصر) | الحالة | الدليل (ملف/Git/متصفح) | دليل تشغيلي | يحتاج تنفيذ؟ |
|---|---|---|---|---|---|
| C-01 | فشل إنشاء الطلب محلياً 500 لغياب `SUPABASE_SERVICE_ROLE_KEY` | **FIXED_IN_CODE_NOT_RUNTIME_VERIFIED** | `lib/supabase/server.ts` يقرأ المفتاح/البديل بلا رابط ثابت؛ **`.env.local` يحوي الآن اسم `SUPABASE_SERVICE_ROLE_KEY`** (بالأسماء فقط) | العائق الموثّق لم يعد قائماً على مستوى التهيئة؛ إنشاء طلب «نجاح» حقيقي لم يُشغَّل (BLOCKED — يكتب في قاعدة الإنتاج) | لا (التهيئة سليمة)؛ تحقق النجاح الحقيقي فقط عند موافقة المالك |
| H-01 | الفوتر يعرض «الرقم الرئيسي» بدل رقم الواتساب | **FIXED_AND_VERIFIED** | `footer.tsx` يستخدم `buildWhatsAppContactUrl(...)`؛ `store-settings.ts` استبدل `nested()` بقراءة `number/international` بالاسم | متصفح على `faisal-metro.vercel.app`: `https://wa.me/201055822824` و`201115308010` | لا |
| H-02 | `upsert` على `store_settings` بدون INSERT policy في RLS | **STILL_PRESENT** | `0017_admin_settings_rls_policies.sql` بها SELECT/UPDATE فقط؛ `settings/actions.ts` يستخدم `.upsert()` | غير مُختبر (جلسة أدمن BLOCKED) | نعم (مهاجرة INSERT أو استبدال بـ update) |
| H-03 | توليد slug فارغ للمنتجات العربية (كسر الرابط عند التعديل) | **STILL_PRESENT** | `products/create-actions.ts`: `slug = name.toLowerCase().replace(/[^a-z0-9]+/g,"-")` → فارغ لاسم عربي | غير مُختبر | نعم |
| H-04 | لا يوجد تحكم `is_hidden` في واجهة المنتج | **STILL_PRESENT** | `grep is_hidden` في `product-form.tsx` و`create-actions.ts` = **غير موجود** (العمود في DB + RPC + RLS موجود دون UI) | غير مُختبر | نعم |
| H-05 | إبطال كاش الإعدادات غير مكتمل | **STILL_PRESENT** | `grep updateTag` في `settings/actions.ts` = **غير موجود**؛ يكتفي بـ `revalidatePath` | غير مؤكّد عملياً | نعم |
| H-06 | أرقام واتساب الإتمام ثابتة من `lib/whatsapp.ts` | **FIXED_AND_VERIFIED** | `whatsapp-order-button.tsx` يستخدم `useSettings().whatsappNumbers`؛ ثابت `WHATSAPP_NUMBERS` **محذوف** من `lib/whatsapp.ts` | سلوك الإتمام يستخدم أرقام الإعدادات (متصفح) | لا |
| M-01 | نصوص التوصيل في السلة ثابتة لا تقرأ من الإعدادات | **STILL_PRESENT** | `cart-summary.tsx` يثبّت «مجاني عند 1000 جنيه» و«20-30 دقيقة» | — | نعم |
| M-02 | بلا آلية متابعة عند `PRICE_CHANGED` | **FIXED_AND_VERIFIED** | `whatsapp-order-button.tsx`: عرض الفروقات + زر «تحديث الصفحة للأسعار الجديدة» | مدعوم بالكود + سلوك Phase 1 | لا |
| M-03 | `metadataBase: http://localhost:3000` في الإنتاج | **STILL_PRESENT** | `app/layout.tsx` سطر `metadataBase: new URL("http://localhost:3000")` | — | نعم |
| M-04 | صفحة غير موجودة ترجع HTTP 200 بدل 404 | **STILL_PRESENT** | `notFound()` مستدعى في `products/[slug]` و`categories/[slug]`؛ المشكلة في Next 16 + `"use cache"` → 200 | متصفح/curl أثبت 200 (فحص سابق) | نعم |
| M-05 | حفظ عدة مفاتيح الإعدادات يخفي أخطاء جزئية | **STILL_PRESENT** | `settings-form.tsx`: `savingKey` واحد + `Promise.all` + حفظ تسلسلي | — | نعم |
| M-06 | RPC `create_order_with_items` قابلة للتنفيذ بـ `anon` (مخاطر أمان) | **STILL_PRESENT** | مهاجرة `0014` (security definer) + `PHASE_0_ACCESS_VERIFICATION_REPORT`: EXECUTE مسموح لـ anon؛ بلا rate limit | لم يُنفذ أي نداء (قيد) | نعم |
| M-07 | سياسات 0017 بدون `to authenticated` صراحة | **STILL_PRESENT** | `0017_admin_settings_rls_policies.sql` بدون `to authenticated` | — | نعم |
| M-08 | عدّادات الأدمن تستخدم الدوال العامة (تستثني المخفي) | **STILL_PRESENT** | `admin/page.tsx` يستدعي `getAllProducts/getCategories` | غير مُختبر | نعم |
| M-09 | النقل+حذف الفئة غير ذري | **STILL_PRESENT** | `categories/create-actions.ts` `reassignAndDeleteCategory` = عمليتان منفصلتان | غير مُختبر | نعم |
| M-10 | لا يوجد إطار اختبارات | **STILL_PRESENT** | `package.json` بلا test script | — | نعم |
| M-11 | `middleware.ts` مهجور (يُنصح `proxy.ts`) | **STILL_PRESENT** | `middleware.ts` موجود و**`proxy.ts` غير موجود** (تحقق) | بناء يظهر تحذير | نعم |
| M-12 | شريط الفئات لا يمرّر فعلياً | **STILL_PRESENT** | `category-scroll.tsx`: `grid`+`overflow-x-auto`+سحب، و`scrollbar-hide` غير معرّف | — | نعم |
| M-13 | تحقق سيرفر ضعيف في المنتجات | **STILL_PRESENT** | `products/create-actions.ts` بلا تحقق `previous_price>price`/تفرد slug/وجود الفئة صراحة | — | نعم |
| L-01 | كود/اعتماديات غير مستخدمة | **STILL_PRESENT** | `data/*` القديم + مكونات غير مستوردة + `@base-ui/react` | — | نعم (تنظيف) |
| L-02 | ملفات تجريبية/تشخيصية في الجذر | **STILL_PRESENT** | `test_order.json`, `test_order2.json`, `diagnostic/` **ما زالت موجودة** (تحقق) | — | نعم (تنظيف) |
| L-03 | تحذيرات LCP للصور | **STILL_PRESENT** | تحذيرات Next عند البناء (صور فوق الطية) | — | نعم (تحسين) |
| L-04 | صفحة `/categories` تعرض الحرف الأول لا صورة الفئة | **STILL_PRESENT** | `app/categories/page.tsx` | — | نعم |
| L-05 | نص placeholder البحث «مترو ماركت» مقابل «مترو الفيصل» | **STILL_PRESENT** | `components/layout/header.tsx` | — | نعم |

---

## تجميع العدّ

| الحالة | العدّ | البنود |
|---|---|---|
| FIXED_AND_VERIFIED | **3** | H-01, H-06, M-02 |
| FIXED_IN_CODE_NOT_RUNTIME_VERIFIED | **1** | C-01 |
| PARTIALLY_FIXED | **0** | — |
| STILL_PRESENT | **21** | H-02, H-03, H-04, H-05, M-01, M-03, M-04, M-05, M-06, M-07, M-08, M-09, M-10, M-11, M-12, M-13, L-01, L-02, L-03, L-04, L-05 |
| STALE_FINDING | — | كل ادعاء «BROKEN/500» في المستندات الثلاثة الآن **لم يعد مطابقاً للكود** (انظر الملاحظة) |
| BLOCKED | — (عابر) | كل اختبارات جلسة الأدمن + إنشاء طلب «نجاح» حقيقي + ربط النشر بالـ SHA |

**الإجمالي المصنّف: 25 بنداً = 4 مُصلَح (3 مؤكّد + 1 على مستوى الكود) + 21 قائم.**

> [!NOTE]
> **STALE_FINDING:** المستندات الثلاثة (`PROJECT_AUDIT_REPORT.md` وغيرها) تصف C-01 كـ «BROKEN» وH-01 كـ «BROKEN» — هذه الأوصاف **مستثناة من الواقع الحالي** لأن الكود والبيئة الحاليين أزالا العيب. المصفوفة أعلاه تعكس **الحالة الفعلية**، ولا يُعتدّ بالوصف القديم كدليل.
