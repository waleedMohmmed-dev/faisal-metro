import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import Image from "next/image";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { getCategories, getAllProducts } from "@/lib/catalog";
import { countByCategory, isCategoryVisible } from "@/lib/catalog-search";
import { categoryImages } from "@/lib/category-images";

export const metadata: Metadata = {
  title: "جميع الفئات",
  description: "تصفح جميع فئات المنتجات في مترو الفيصل.",
};

export default async function CategoriesPage() {
  "use cache";
  cacheLife("minutes");
  const [categories, products] = await Promise.all([
    getCategories(),
    getAllProducts(),
  ]);
  const counts = countByCategory(products);
  const availableCategories = categories.filter((category) =>
    isCategoryVisible(category, counts)
  );

  return (
    <>
      <Header />
      <main className="min-h-screen bg-soft-gray">
        <div className="mx-auto max-w-7xl px-4 py-6 pb-24 md:pb-6">
          <h1 className="mb-5 text-2xl font-extrabold text-navy">
            جميع الفئات
          </h1>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {availableCategories.map((category) => {
              const img = category.image?.startsWith("http")
                ? category.image
                : categoryImages[category.slug] ??
                  category.image ??
                  products.find(
                    (p) => p.categoryId === category.id && p.image
                  )?.image;

              return (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="flex flex-col items-center rounded-xl border border-border-gray bg-white p-3 text-center transition-shadow hover:shadow-md"
                >
                  {img ? (
                    <div
                      className="mb-2 flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-soft-gray"
                      aria-hidden="true"
                    >
                      <Image
                        src={img}
                        alt=""
                        fill
                        sizes="(max-width: 639px) 50vw, (max-width: 767px) 33vw, (max-width: 1023px) 25vw, 16vw"
                        className="object-contain p-3 sm:p-4"
                      />
                    </div>
                  ) : (
                    <span
                      className="mb-2 flex aspect-square w-full items-center justify-center rounded-lg bg-soft-gray text-4xl font-extrabold text-brand-gray"
                      aria-hidden="true"
                    >
                      {category.name.slice(0, 1)}
                    </span>
                  )}
                  <span className="text-sm font-bold text-navy">
                    {category.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
      <BottomNav />
    </>
  );
}
