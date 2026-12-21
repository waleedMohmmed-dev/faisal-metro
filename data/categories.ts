import type { Category } from "@/types/category";

export const categories: Category[] = [
  {
    id: "cat-offers",
    slug: "offers",
    name: "عروض",
    description: "أفضل العروض والخصومات على منتجات مختارة من مترو الفيصل.",
    image: "/images/categories/offers.png",
  },
  {
    id: "cat-fruits-vegetables",
    slug: "fruits-vegetables",
    name: "الفواكه والخضروات",
    description: "فواكه وخضروات طازجة يومياً بأفضل الأسعار.",
    image: "/images/categories/fruits-veg.png",
  },
  {
    id: "cat-bakery",
    slug: "bakery",
    name: "المخبوزات",
    description: "خبز ومخبوزات طازجة على مدار الساعة.",
    image: "/images/categories/bakery.png",
  },
  {
    id: "cat-meat-poultry-seafood",
    slug: "meat-poultry-seafood",
    name: "دواجن ولحوم ومأكولات بحرية",
    description: "لحوم ودواجن ومأكولات بحرية طازجة وعالية الجودة.",
    image: "/images/categories/meat.png",
  },
  {
    id: "cat-ready-to-eat",
    slug: "ready-to-eat",
    name: "جاهز للأكل",
    description: "وجبات جاهزة سريعة ولذيذة للعائلة.",
    image: "/images/categories/ready-to-eat.png",
  },
  {
    id: "cat-dairy-eggs",
    slug: "dairy-eggs",
    name: "منتجات الألبان والبيض",
    description: "أجود أنواع منتجات الألبان والبيض الطازج.",
    image: "/images/categories/dairy.png",
  },
  {
    id: "cat-fresh-food",
    slug: "fresh-food",
    name: "أطعمة طازجة",
    description: "تشكيلة متنوعة من الأطعمة الطازجة يومياً.",
    image: "/images/categories/fresh-food.png",
  },
  {
    id: "cat-beverages",
    slug: "beverages",
    name: "المشروبات",
    description: "مشروبات باردة وساخنة وعصائر طبيعية.",
    image: "/images/categories/beverages.png",
  },
  {
    id: "cat-ice-cream",
    slug: "ice-cream",
    name: "الآيس كريم",
    description: "تشكيلة مميزة من الآيس كريم والحلويات المجمدة.",
    image: "/images/categories/ice-cream.png",
  },
  {
    id: "cat-snacks-chocolate",
    slug: "snacks-chocolate",
    name: "السناكس والحلويات",
    description: "شوكولاتة وبسكويت ووجبات خفيفة متنوعة.",
    image: "/images/categories/snacks.png",
  },
  {
    id: "cat-milk",
    slug: "milk",
    name: "حليب",
    description: "حليب طازج وطويل الأمد بماركات عالمية.",
    image: "/images/categories/milk.png",
  },
  {
    id: "cat-frozen-food",
    slug: "frozen-food",
    name: "الأطعمة المجمدة",
    description: "خضروات وفواكه ووجبات مجمدة للحفاظ على الطزاجة.",
    image: "/images/categories/frozen.png",
  },
  // Additional categories from reference screenshot
  {
    id: "cat-health-beauty",
    slug: "health-beauty",
    name: "الصحة والجمال",
    description: "منتجات العناية الشخصية ومستحضرات التجميل.",
    image: "/images/categories/fresh-food.png",
  },
  {
    id: "cat-cleaning",
    slug: "cleaning",
    name: "التنظيف والغسيل",
    description: "منتجات التنظيف والغسيل والمنظفات.",
    image: "/images/categories/fresh-food.png",
  },
  {
    id: "cat-cooking",
    slug: "cooking",
    name: "الطهي والخبز",
    description: "منتجات الطهي والتوابل والمعلبات.",
    image: "/images/categories/fresh-food.png",
  },
  {
    id: "cat-coffee-tea",
    slug: "coffee-tea",
    name: "القهوة والشاي",
    description: "قهوة وشاي ومشروبات ساخنة.",
    image: "/images/categories/beverages.png",
  },
  {
    id: "cat-household",
    slug: "household",
    name: "المستلزمات المنزلية",
    description: "أدوات ومستلزمات المنزل والأجهزة.",
    image: "/images/categories/fresh-food.png",
  },
  {
    id: "cat-disposable",
    slug: "disposable",
    name: "للاستعمال مرة واحدة",
    description: "أطباق وأكواب وأدوات للاستعمال مرة واحدة.",
    image: "/images/categories/fresh-food.png",
  },
  {
    id: "cat-canned",
    slug: "canned",
    name: "معلبات",
    description: "أطعمة معلبة ومحفوظة.",
    image: "/images/categories/fresh-food.png",
  },
  {
    id: "cat-breakfast",
    slug: "breakfast",
    name: "طعام الإفطار",
    description: "حبوب وفواكه ومنتجات الإفطار.",
    image: "/images/categories/fresh-food.png",
  },
  {
    id: "cat-kids",
    slug: "kids",
    name: "ركن الأطفال",
    description: "منتجات الأطفال والحفاظات والألعاب.",
    image: "/images/categories/fresh-food.png",
  },
  {
    id: "cat-personal-care",
    slug: "personal-care",
    name: "العناية الشخصية",
    description: "منتجات العناية الشخصية والصحية.",
    image: "/images/categories/fresh-food.png",
  },
  {
    id: "cat-protein",
    slug: "protein",
    name: "البروتين والنظام الغذائي",
    description: "مكملات البروتين والنظام الغذائي.",
    image: "/images/categories/fresh-food.png",
  },
  {
    id: "cat-spices",
    slug: "spices",
    name: "التوابل والصلصات",
    description: "توابل وصلصات ومنكهات الطعي.",
    image: "/images/categories/fresh-food.png",
  },
];

export const getCategoryBySlug = (slug: string) =>
  categories.find((c) => c.slug === slug);

export const getCategoryById = (id: string) =>
  categories.find((c) => c.id === id);
