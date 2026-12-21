import Link from "next/link";

export function CategoryNavigation() {
  const categories = [
    { title: "عروض", slug: "offers", icon: "🎁" },
    { title: "منتجات الألبان والبيض", slug: "dairy-eggs", icon: "🥛" },
    { title: "الفواكه والخضروات", slug: "fruits-vegetables", icon: "🍎" },
  ];

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-3 pt-1 sm:px-5">
        <div className="grid grid-cols-3 gap-2">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="relative h-32 overflow-hidden rounded-t-[22px] bg-soft-gray text-center transition-colors hover:bg-border-gray sm:h-44"
            >
              <span className="absolute inset-x-1 top-2 z-10 text-[15px] font-black leading-tight text-navy sm:text-xl">
                {category.title}
              </span>
              <span
                className="absolute bottom-0 left-1/2 flex h-24 w-24 -translate-x-1/2 items-end justify-center text-6xl sm:h-32 sm:w-32 sm:text-8xl"
                aria-hidden="true"
              >
                {category.icon}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
