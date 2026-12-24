-- ============================================================================
-- Metro El Faisal — Phase 2C
-- Migration 0006: Initial product import + import marker
--
-- PURPOSE
--   Seed the 40 existing products into Supabase. These are the INITIAL
--   imported values — the store owner will later edit products, prices,
--   availability and curation flags from the dashboard (Phase 3).
--
--   Source of truth: data/products.ts (products) + data/most-requested.ts
--   (is_most_requested classification). Prices are the current catalog values
--   (marked illustrative in the source) — none are invented.
--
--   Best-seller flags come from products.isBestSeller; most-requested flags
--   come from the 21-ID list in data/most-requested.ts.
--
-- IMAGE MAPPING (preserve existing Vercel-hosted public assets):
--   image_url stores the SAME local public paths the frontend already uses,
--   so they resolve against the deployed Vercel origin. The 4 products with
--   no image keep image_url = '' and fall back to the SmartImage text label,
--   exactly as today. No duplicate copies are made in Supabase Storage.
--
-- IDEMPOTENCY / SAFETY:
--   `on conflict (id) do nothing` → re-running is a no-op for existing rows,
--   so newer owner-managed data is NEVER overwritten by this stale local
--   import. No rows are deleted.
--
--   The `catalog_import` marker row records what was imported when; it is
--   intentionally NOT part of the public RLS read whitelist.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Products (40)
--    Columns order:
--    (id, category_id, name, slug, description, price, previous_price,
--     image_url, brand, unit, is_available, is_best_seller, is_most_requested,
--     is_on_sale, is_featured, sort_order)
--    previous_price is NULL for products not on sale.
-- ----------------------------------------------------------------------------
insert into public.products
  (id, category_id, name, slug, description, price, previous_price, image_url, brand, unit, is_available, is_best_seller, is_most_requested, is_on_sale, is_featured, sort_order)
values
  ('p1', 'cat-dairy-eggs','حليب جهينة كامل الدسم','juhayna-milk-full','حليب جهينة كامل الدسم طازج، غني بالكالسيوم والفيتامينات، مثالي للعائلة.',35,40,'/images/products/juhayna-milk-full.png','جهينة','لتر',true,true,false,true,true,0),
  ('p2', 'cat-dairy-eggs','زبادي جهينة طبيعي','juhayna-yogurt-plain','زبادي طبيعي كريمي من جهينة، مصنع من أجود أنواع الحليب الطازج.',12,null,'/images/products/juhayna-yogurt-plain.png','جهينة','علبة',true,true,false,false,true,1),
  ('p3', 'cat-dairy-eggs','جبنة بيضاء','cheese-white','جبنة بيضاء طرية ولذيذة، مثالية للفطور والسندويشات.',45,null,'/images/products/cheese-white.png','مترو الفيصل','كيلو',true,false,true,false,false,2),
  ('p4', 'cat-dairy-eggs','جبنة شيدر شرائح','cheese-cheddar','شرائح جبنة شيدر عالية الجودة من المراعي، مثالية للسندويشات.',160,180,'/images/products/almarai-cheese-cheddar.png','المراعي','علبة',true,false,true,true,true,3),
  ('p5', 'cat-dairy-eggs','بيض بلدي 30 حبة','eggs-baladi','بيض بلدي طازج، مصدر ممتاز للبروتين.',85,null,'/images/products/eggs.png','مترو الفيصل','علبة',true,true,false,false,false,4),
  ('p6', 'cat-dairy-eggs','زبدة طبيعية','butter','زبدة طبيعية، غنية بالطعم للفطور والخبز.',55,null,'/images/products/butter.png','مترو الفيصل','علبة',true,false,true,false,false,5),
  ('p7', 'cat-milk','حليب بارد كامل الدسم','milk-fresh','حليب بارد طازج كامل الدسم، محفوظ في الثلاجة.',38,null,'/images/products/almarai-milk-fresh.png','المراعي','لتر',true,true,false,false,true,6),
  ('p8', 'cat-milk','حليب طويل الأمد كامل الدسم','milk-uht','حليب طويل الأمد كامل الدسم غني وكريمي، مناسب للتخزين بدون ثلاجة.',32,36,'/images/products/almarai-milk-uht.png','المراعي','لتر',true,true,false,true,false,7),
  ('p9', 'cat-milk','حليب خالي الدسم','milk-skim','حليب خالي الدسم من جهينة لمن يتبعون حمية غذائية.',34,null,'/images/products/juhayna-milk-skim.png','جهينة','لتر',true,false,true,false,false,8),
  ('p10','cat-fruits-vegetables','طماطم طازجة','tomatoes','طماطم حمراء طازجة، مثالية للسلطات والطهي.',15,null,'/images/products/tomato.png','مترو الفيصل','كيلو',true,true,false,false,false,9),
  ('p11','cat-fruits-vegetables','خيار طازج','cucumber','خيار طازج ومقرمش للسلطات.',12,null,'/images/products/cucumber.png','مترو الفيصل','كيلو',true,false,true,false,false,10),
  ('p12','cat-fruits-vegetables','تفاح أحمر','apples','تفاح أحمر حلو ومقرمش، غني بالألياف.',40,48,'/images/products/apple.png','مترو الفيصل','كيلو',true,false,true,true,true,11),
  ('p13','cat-fruits-vegetables','برتقال بلدي','oranges','برتقال بلدي طازج، عصير لذيذ وغني بفيتامين C.',22,null,'/images/products/orange.png','مترو الفيصل','كيلو',true,true,false,false,false,12),
  ('p14','cat-fruits-vegetables','بطاطس','potatoes','بطاطس طازجة للقلي والطبخ.',14,null,'/images/products/potato.png','مترو الفيصل','كيلو',true,false,true,false,false,13),
  ('p15','cat-bakery','خبز بلدي','bread-baladi','خبز بلدي طازج، مخبوز يومياً.',1,null,'/images/products/bread-baladi.png','مترو الفيصل','رغيفة',true,true,false,false,true,14),
  ('p16','cat-bakery','خبز فينو','bread-fino','خبز فينو طري ومحبب للعائلة.',2,null,'/images/products/bread-fino.png','مترو الفيصل','علبة',true,true,false,false,false,15),
  ('p17','cat-bakery','كيك شوكولاتة','cake','كيك شوكولاتة طازج للفطور.',25,null,'/images/products/cake.png','مترو الفيصل','قطعة',true,false,true,false,false,16),
  ('p18','cat-meat-poultry-seafood','دجاج مجمد كامل','chicken-frozen','دجاج كامل مجمد، جودة عالية وطازج.',110,125,'/images/products/chicken-frozen.png','مترو الفيصل','كيلو',true,true,false,true,true,17),
  ('p19','cat-meat-poultry-seafood','لحم بقري مفروم','beef-minced','لحم بقري مفروم طازج، مثالي للكفتة والبشاميل.',190,null,'/images/products/beef-minced.png','مترو الفيصل','كيلو',true,false,true,false,false,18),
  ('p20','cat-meat-poultry-seafood','بلطي مجمد','fish-frozen','بلطي مجمد طازج، جودة ممتازة.',75,null,'/images/products/fish-frozen.png','مترو الفيصل','كيلو',true,false,true,false,false,19),
  ('p21','cat-beverages','مياه معدنية 1.5 لتر','water','مياه معدنية نقية ومنعشة 1.5 لتر.',6,null,'/images/products/water.png','صفوة','زجاجة',true,true,false,false,false,20),
  ('p22','cat-beverages','عصير مانجو','juice-mango','عصير مانجو طبيعي من المراعي، غني بالطعم.',18,null,'/images/products/almarai-juice-mango.png','المراعي','علبة',true,false,true,false,true,21),
  ('p23','cat-beverages','شاي ليبتون','tea','شاي ليبتون الأصلي، نكهة قوية ولذيذة.',45,null,'/images/products/tea-lipton.png','ليبتون','علبة',true,true,false,false,false,22),
  ('p24','cat-beverages','قهوة نيسكافيه','coffee','قهوة نيسكافيه سريعة التحضير، نكهة أصيلة.',95,110,'/images/products/coffee-nescafe.png','نستله','جار',true,false,true,true,true,23),
  ('p25','cat-snacks-chocolate','شيبسي','chips','بطاطس مقرمشة بنكهة الشيبسي الشهيرة.',10,null,'/images/products/chips-lays.png','شيبسي','علبة',true,true,false,false,false,24),
  ('p26','cat-snacks-chocolate','توينكيز','chocolate-twinkies','كيك تونكيز كريمي من إديتا.',30,null,'/images/products/edita-twinkies.png','إديتا','علبة',true,false,true,false,true,25),
  ('p27','cat-snacks-chocolate','بسكويت شاي','biscuit','بسكويت مقرمش للشاي والقهوة.',15,null,'','تيلكور','علبة',true,false,true,false,false,26),
  ('p28','cat-frozen-food','خضروات مجمدة مشكلة','frozen-veg','خضروات مجمدة مشكلة، محتفظة بقيمتها الغذائية.',28,null,'/images/products/frozen-veg.png','مترو الفيصل','كيس',true,false,true,false,false,27),
  ('p29','cat-frozen-food','بطاطس مقلية مجمدة','french-fries','بطاطس مقلية مجمدة جاهزة للقلي.',35,42,'/images/products/french-fries.png','مترو الفيصل','كيس',true,true,false,true,true,28),
  ('p30','cat-frozen-food','سبانخ مجمد','frozen-spinach','سبانخ مجمدة طازجة للطبخ.',20,null,'/images/products/frozen-spinach.png','مترو الفيصل','كيس',true,false,true,false,false,29),
  ('p31','cat-ice-cream','آيس كريم فانيليا فريسكا','icecream-vanilla','آيس كريم فريسكا بنكهة الفانيليا.',40,null,'','إديتا','علبة',true,true,false,false,true,30),
  ('p32','cat-ice-cream','آيس كريم فراولة فريسكا','icecream-strawberry','آيس كريم فراولة من فريسكا.',42,null,'','إديتا','علبة',true,false,true,false,false,31),
  ('p33','cat-ready-to-eat','كشري جاهز','koshari','كشري مصري جاهز للسخانة والأكل.',35,null,'/images/products/koshari.png','مترو الفيصل','وجبة',true,true,false,false,false,32),
  ('p34','cat-ready-to-eat','ملوخية مجمدة','molokhia','ملوخية مجمدة جاهزة للطبخ.',18,null,'/images/products/molokhia.png','مترو الفيصل','كيس',true,false,true,false,false,33),
  ('p35','cat-fresh-food','أرز قلعة كحلة','rice','أرز قلعة كحلة المصري، حبة طويلة وناعمة.',55,null,'','قلعة كحلة','كيلو',true,true,false,false,true,34),
  ('p36','cat-fresh-food','مكرونة سباغيتي','pasta','مكرونة سباغيتي رقم 1، مصنوعة من قمح مصري.',18,22,'/images/products/spaghetti.png','مترو الفيصل','كيس',true,true,false,true,false,35),
  ('p37','cat-fresh-food','زيت عباد الشمس','oil','زيت طهي عباد الشمس 1 لتر، نقي وطبيعي.',60,null,'/images/products/oil-sunflower.png','مترو الفيصل','زجاجة',true,false,true,false,true,36),
  ('p38','cat-fresh-food','سكر أبيض','sugar','سكر أبيض ناعم، جودة عالية.',38,null,'/images/products/sugar.png','مترو الفيصل','كيلو',true,true,false,false,false,37),
  ('p39','cat-fresh-food','دقيق أبيض','flour','دقيق أبيض للخبز والمعجنات.',25,null,'/images/products/flour.png','مترو الفيصل','كيلو',true,false,true,false,false,38),
  ('p40','cat-beverages','عصير برتقال جهينة','juice-orange','عصير برتقال طبيعي من جهينة.',65,null,'/images/products/juhayna-juice-orange.png','جهينة','علبة',true,false,true,false,false,39)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 2. Import marker (NOT in the public read whitelist → not exposed to visitors)
-- ----------------------------------------------------------------------------
insert into public.store_settings (key, value)
values (
  'catalog_import',
  jsonb_build_object(
    'source', 'data/products.ts + data/categories.ts + data/most-requested.ts',
    'imported_at', to_char(now(), 'YYYY-MM-DD"T"HH24:MI:SZ'),
    'categories', 24,
    'products', 40,
    'note', 'Initial imported values. The store owner manages all catalog data from the dashboard; these seed migrations are one-time no-ops on re-run for existing rows.'
  )
)
on conflict (key) do nothing;
