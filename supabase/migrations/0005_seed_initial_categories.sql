-- ============================================================================
-- Metro El Faisal — Phase 2C
-- Migration 0005: Initial category import (one-time seed from data/categories.ts)
--
-- PURPOSE
--   Seed the 24 existing categories into Supabase so the storefront can read
--   them from the database. These are the INITIAL imported values — the store
--   owner will later edit categories from the dashboard (Phase 3).
--
--   Source of truth: data/categories.ts
--   No values are invented; fields absent from the source use schema defaults.
--   image_url values are the SAME local public paths the frontend already uses
--   (served from the Vercel public/ directory), so no Supabase Storage copy
--   is needed and the local image directory stays intact.
--
-- IDEMPOTENCY / SAFETY:
--   `on conflict (id) do nothing` → re-running is a no-op for existing rows,
--   so newer owner-managed category data is NEVER overwritten by this stale
--   local import. No rows are deleted.
-- ============================================================================

insert into public.categories
  (id, name, slug, description, image_url, sort_order, is_active)
values
  ('cat-offers',                 'عروض',                          'offers',             'أفضل العروض والخصومات على منتجات مختارة من مترو الفيصل.', '/images/categories/offers.png',      0, true),
  ('cat-dairy-eggs',            'منتجات الألبان والبيض',          'dairy-eggs',         'أجود أنواع منتجات الألبان والبيض الطازج.',                   '/images/categories/dairy.png',       1, true),
  ('cat-fruits-vegetables',     'الفواكه والخضروات',             'fruits-vegetables',  'فواكه وخضروات طازجة يومياً بأفضل الأسعار.',                 '/images/categories/fruits-veg.png',  2, true),
  ('cat-bakery',                'المخبوزات',                      'bakery',             'خبز ومخبوزات طازجة على مدار الساعة.',                     '/images/categories/bakery.png',      3, true),
  ('cat-meat-poultry-seafood',  'دواجن ولحوم ومأكولات بحرية',   'meat-poultry-seafood','لحوم ودواجن ومأكولات بحرية طازجة وعالية الجودة.',      '/images/categories/meat.png',        4, true),
  ('cat-ready-to-eat',          'جاهز للأكل',                     'ready-to-eat',       'وجبات جاهزة سريعة ولذيذة للعائلة.',                   '/images/categories/ready-to-eat.png',5, true),
  ('cat-fresh-food',            'أطعمة طازجة',                    'fresh-food',         'تشكيلة متنوعة من الأطعمة الطازجة يومياً.',             '/images/categories/fresh-food.png',  6, true),
  ('cat-beverages',             'المشروبات',                      'beverages',          'مشروبات باردة وساخنة وعصائر طبيعية.',                 '/images/categories/beverages.png',   7, true),
  ('cat-ice-cream',             'الآيس كريم',                     'ice-cream',          'تشكيلة مميزة من الآيس كريم والحلويات المجمدة.',      '/images/categories/ice-cream.png',   8, true),
  ('cat-snacks-chocolate',      'السناكس والحلويات',              'snacks-chocolate',   'شوكولاتة وبسكويت ووجبات خفيفة متنوعة.',               '/images/categories/snacks.png',      9, true),
  ('cat-milk',                  'حليب',                           'milk',               'حليب طازج وطويل الأمد بماركات عالمية.',               '/images/categories/milk.png',        10, true),
  ('cat-frozen-food',           'الأطعمة المجمدة',                'frozen-food',        'خضروات وفواكه ووجبات مجمدة للحفاظ على الطزاجة.',     '/images/categories/frozen.png',      11, true),
  ('cat-health-beauty',         'الصحة والجمال',                  'health-beauty',      'منتجات العناية الشخصية ومستحضرات التجميل.',           '/images/categories/fresh-food.png',  12, true),
  ('cat-cleaning',              'التنظيف والغسيل',                'cleaning',           'منتجات التنظيف والغسيل والمنظفات.',                    '/images/categories/fresh-food.png',  13, true),
  ('cat-cooking',               'الطهي والخبز',                   'cooking',            'منتجات الطهي والتوابل والمعلبات.',                     '/images/categories/fresh-food.png',  14, true),
  ('cat-coffee-tea',            'القهوة والشاي',                   'coffee-tea',         'قهوة وشاي ومشروبات ساخنة.',                            '/images/categories/beverages.png',   15, true),
  ('cat-household',             'المستلزمات المنزلية',            'household',          'أدوات ومستلزمات المنزل والأجهزة.',                     '/images/categories/fresh-food.png',  16, true),
  ('cat-disposable',            'للاستعمال مرة واحدة',            'disposable',         'أطباق وأكواب وأدوات للاستعمال مرة واحدة.',             '/images/categories/fresh-food.png',  17, true),
  ('cat-canned',                'معلبات',                         'canned',             'أطعمة معلبة ومحفوظة.',                                 '/images/categories/fresh-food.png',  18, true),
  ('cat-breakfast',             'طعام الإفطار',                   'breakfast',          'حبوب وفواكه ومنتجات الإفطار.',                         '/images/categories/fresh-food.png',  19, true),
  ('cat-kids',                  'ركن الأطفال',                    'kids',               'منتجات الأطفال والحفاظات والألعاب.',                   '/images/categories/fresh-food.png',  20, true),
  ('cat-personal-care',         'العناية الشخصية',                'personal-care',      'منتجات العناية الشخصية والصحية.',                       '/images/categories/fresh-food.png',  21, true),
  ('cat-protein',               'البروتين والنظام الغذائي',        'protein',            'مكملات البروتين والنظام الغذائي.',                     '/images/categories/fresh-food.png',  22, true),
  ('cat-spices',                'التوابل والصلصات',               'spices',             'توابل وصلصات ومنكهات الطعي.',                          '/images/categories/fresh-food.png',  23, true)
on conflict (id) do nothing;
