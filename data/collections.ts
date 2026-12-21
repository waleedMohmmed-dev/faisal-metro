export interface Collection {
  id: string;
  title: string;
  slug: string;
}

export const collections: Collection[] = [
  { id: "col-best-sellers", title: "الأكثر مبيعاً", slug: "best-sellers" },
  { id: "col-offers", title: "عروض مترو الفيصل", slug: "offers" },
  { id: "col-dairy", title: "منتجات الألبان", slug: "dairy" },
  { id: "col-new", title: "وصل حديثاً", slug: "new" },
  { id: "col-picks", title: "اختيارات مترو الفيصل", slug: "picks" },
  { id: "col-recommended", title: "منتجات ننصحك بها", slug: "recommended" },
];
