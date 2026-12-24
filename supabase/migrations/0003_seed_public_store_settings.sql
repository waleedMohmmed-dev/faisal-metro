-- ============================================================================
-- Metro El Faisal — Phase 2B
-- Migration 0003: Seed ONLY confirmed public store settings.
--
-- What IS seeded (public, confirmed store information from the existing
--   frontend `data/site-info.ts` — safe, non-pricing, non-catalog):
--     store_address, landline, facebook_url, working_hours,
--     whatsapp_numbers, whatsapp_group_url, delivery_messages
--
-- What is NOT seeded here:
--   * No catalog products (owner-managed in the future dashboard).
--   * No categories rows (owner-managed).
--   * No delivery FEE. The delivery text is informational only ("free at
--     1000 EGP" is a message the owner may edit, not a computed value).
--     The `delivery_messages` key holds the existing informational copy.
--
-- Idempotent: upserts by key so re-running never duplicates rows.
-- ============================================================================

insert into public.store_settings (key, value) values
  ('store_address', jsonb_build_object(
     'text', 'سيدي بشر، عمارة 10، مدخل مدينة فيصل، الإسكندرية.'
  )),
  ('landline', jsonb_build_object(
     'number', '035372933'
  )),
  ('facebook_url', jsonb_build_object(
     'url', 'https://web.facebook.com/profile.php?id=61592495426358'
  )),
  ('working_hours', jsonb_build_object(
     'text', 'خدمة 24 ساعة'
  )),
  ('whatsapp_numbers', jsonb_build_object(
     'primary',   jsonb_build_object('label', 'الرقم الرئيسي', 'number', '01055822824', 'international', '201055822824'),
     'secondary', jsonb_build_object('label', 'الرقم الثانوي', 'number', '01115308010', 'international', '201115308010')
  )),
  ('whatsapp_group_url', jsonb_build_object(
     'url', 'https://chat.whatsapp.com/FZWKkRyuI0a71Jxk09dh0W?s=sw&p=i&iam=2'
  )),
  ('delivery_messages', jsonb_build_object(
     'free_delivery_text', 'التوصيل مجاني عند الطلب بـ 1000 جنيه',
     'time_text', 'مدة توصيل الأوردر من 20 إلى 30 دقيقة',
     'note', 'رسائل معلوماتية فقط. لا يوجد رسم توصيل محسوب أو مفترض في النظام؛ رسوم التوصيل يتفق عليها صاحب المتجر يدوياً.'
  ))
on conflict (key) do update set
  value      = excluded.value,
  updated_at = now();
