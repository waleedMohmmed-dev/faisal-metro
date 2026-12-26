"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Home } from "lucide-react";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";
import { ProductGrid } from "@/components/products/product-grid";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { BottomNav } from "@/components/layout/bottom-nav";

type SortOption = "default" | "price-asc" | "price-desc" | "name";

interface CategoryPageClientProps {
  slug: string;
  category: Category;
  products: Product[];
}

export function CategoryPageClient({ category, products }: CategoryPageClientProps) {
  const [sort, setSort] = useState<SortOption>("default");
  const allProducts = products;
  const sortedProducts = useMemo(() => {
    const copy = [...allProducts];
    switch (sort) {
      case "price-asc":
        return copy.sort((a, b) => a.price - b.price);
      case "price-desc":
        return copy.sort((a, b) => b.price - a.price);
      case "name":
        return copy.sort((a, b) => a.name.localeCompare(b.name, "ar"));
      default:
        return copy;
    }
  }, [allProducts, sort]);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-soft-gray">
        <div className="mx-auto max-w-7xl px-4 py-6 pb-24 md:pb-6">
          <nav
            className="mb-4 flex items-center gap-1 text-sm text-brand-gray"
            aria-label="مسار التنقل"
          >
            <Link href="/" className="flex items-center gap-1 hover:text-navy">
              <Home className="h-4 w-4" />
              الرئيسية
            </Link>
            <ChevronLeft className="h-4 w-4" />
            <span className="font-bold text-navy">{category.name}</span>
          </nav>

          <div className="mb-6 rounded-xl bg-white p-4 shadow-sm">
            <h1 className="text-2xl font-extrabold text-navy">{category.name}</h1>
            <p className="mt-1 text-sm text-brand-gray">{category.description}</p>
          </div>

          <div className="mb-4 flex items-center justify-between rounded-xl bg-white p-3 shadow-sm">
            <span className="text-sm font-bold text-navy">
              {sortedProducts.length} منتج
            </span>
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-sm text-brand-gray">
                ترتيب حسب:
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="rounded-lg border border-border-gray bg-white px-2 py-1.5 text-base text-navy focus:border-navy focus:outline-none sm:text-sm"
              >
                <option value="default">الافتراضي</option>
                <option value="price-asc">السعر: من الأقل للأعلى</option>
                <option value="price-desc">السعر: من الأعلى للأقل</option>
                <option value="name">الاسم</option>
              </select>
            </div>
          </div>

          {sortedProducts.length > 0 ? (
            <ProductGrid products={sortedProducts} />
          ) : (
            <p className="rounded-xl bg-white p-6 text-center text-brand-gray">
              لا توجد منتجات متاحة في هذه الفئة حاليا.
            </p>
          )}
        </div>
      </main>
      <Footer />
      <BottomNav />
    </>
  );
}
