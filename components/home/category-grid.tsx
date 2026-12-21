import Link from "next/link";
import { categories } from "@/data/categories";

export function CategoryGrid() {
  const categoryIcons: Record<string, string> = {
    offers: "🎁",
    "fruits-vegetables": "🍎",
    bakery: "🥐",
    "meat-poultry-seafood": "🍗",
    "ready-to-eat": "🍱",
    "dairy-eggs": "🧀",
    "fresh-food": "🥗",
    beverages: "🥤",
    "ice-cream": "🍦",
    "snacks-chocolate": "🍫",
    milk: "🥛",
    "frozen-food": "🧊",
  };

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-3 pb-8 sm:px-5">
        <h2 className="mb-3 text-2xl font-black text-navy md:text-3xl">
          تسوق حسب الفئة
        </h2>
        <div className="grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-4 md:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="group flex min-w-0 flex-col items-center text-center"
            >
              <div className="flex h-28 w-full items-center justify-center rounded-xl bg-soft-gray text-6xl sm:h-36 sm:text-7xl">
                <span aria-hidden="true">{categoryIcons[category.slug]}</span>
              </div>
              <span className="mt-2 min-h-10 text-[14px] font-extrabold leading-[1.25] text-navy group-hover:text-royal sm:text-base">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
