import type { Category } from "@/types/category";

export const categories: Category[] = [
  {
    id: "cat-offers",
    slug: "offers",
    name: "عروض",
    description: "أفضل العروض والخصومات على منتجات مختارة من مترو الفيصل.",
    image: "https://picsum.photos/seed/offers/400/400",
  },
  {
    id: "cat-fruits-vegetables",
    slug: "fruits-vegetables",
    name: "الفواكه والخضروات",
    description: "فواكه وخضروات طازجة يومياً بأفضل الأسعار.",
    image: "https://picsum.photos/seed/fruitsveg/400/400",
  },
  {
    id: "cat-bakery",
    slug: "bakery",
    name: "المخبوزات",
    description: "خبز ومخبوزات طازجة على مدار الساعة.",
    image: "https://picsum.photos/seed/bakery/400/400",
  },
  {
    id: "cat-meat-poultry-seafood",
    slug: "meat-poultry-seafood",
    name: "دواجن ولحوم ومأكولات بحرية",
    description: "لحوم ودواجن ومأكولات بحرية طازجة وعالية الجودة.",
    image: "https://picsum.photos/seed/meat/400/400",
  },
  {
    id: "cat-ready-to-eat",
    slug: "ready-to-eat",
    name: "جاهز للأكل",
    description: "وجبات جاهزة سريعة ولذيذة للعائلة.",
    image: "https://picsum.photos/seed/ready/400/400",
  },
  {
    id: "cat-dairy-eggs",
    slug: "dairy-eggs",
    name: "منتجات الألبان والبيض",
    description: "أجود أنواع منتجات الألبان والبيض الطازج.",
    image: "https://picsum.photos/seed/dairy/400/400",
  },
  {
    id: "cat-fresh-food",
    slug: "fresh-food",
    name: "أطعمة طازجة",
    description: "تشكيلة متنوعة من الأطعمة الطازجة يومياً.",
    image: "https://picsum.photos/seed/freshfood/400/400",
  },
  {
    id: "cat-beverages",
    slug: "beverages",
    name: "المشروبات",
    description: "مشروبات باردة وساخنة وعصائر طبيعية.",
    image: "https://picsum.photos/seed/beverages/400/400",
  },
  {
    id: "cat-ice-cream",
    slug: "ice-cream",
    name: "الآيس كريم",
    description: "تشكيلة مميزة من الآيس كريم والحلويات المجمدة.",
    image: "https://picsum.photos/seed/icecream/400/400",
  },
  {
    id: "cat-snacks-chocolate",
    slug: "snacks-chocolate",
    name: "الوجبات الخفيفة والشوكولاتة",
    description: "شوكولاتة وبسكويت ووجبات خفيفة متنوعة.",
    image: "https://picsum.photos/seed/snacks/400/400",
  },
  {
    id: "cat-milk",
    slug: "milk",
    name: "حليب",
    description: "حليب طازج وطويل الأمد بماركات عالمية.",
    image: "https://picsum.photos/seed/milk/400/400",
  },
  {
    id: "cat-frozen-food",
    slug: "frozen-food",
    name: "الأطعمة المجمدة",
    description: "خضروات وفواكه ووجبات مجمدة للحفاظ على الطزاجة.",
    image: "https://picsum.photos/seed/frozen/400/400",
  },
];

export const getCategoryBySlug = (slug: string) =>
  categories.find((c) => c.slug === slug);

export const getCategoryById = (id: string) =>
  categories.find((c) => c.id === id);
