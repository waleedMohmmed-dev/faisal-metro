"use client";

import { Suspense, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search as SearchIcon, X } from "lucide-react";
import { useCatalog } from "@/context/catalog-context";
import { searchProducts } from "@/lib/catalog-search";
import { ProductGrid } from "@/components/products/product-grid";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { BottomNav } from "@/components/layout/bottom-nav";

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  return <SearchResults key={initialQuery} initialQuery={initialQuery} />;
}

function SearchResults({ initialQuery }: { initialQuery: string }) {
  const { products } = useCatalog();
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  const results = useMemo(() => searchProducts(products, query), [products, query]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const value = query.trim();
    router.replace(value ? `/search?q=${encodeURIComponent(value)}` : "/search");
  };

  const handleClear = () => {
    setQuery("");
  };

  return (
    <main className="min-h-screen bg-soft-gray">
      <div className="mx-auto max-w-7xl px-4 py-6 pb-24 md:pb-6">
        <h1 className="mb-4 text-2xl font-extrabold text-navy">البحث</h1>

        <form onSubmit={handleSubmit} className="relative mb-6">
          <SearchIcon className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-gray" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن منتج..."
            className="h-12 w-full rounded-xl border border-border-gray bg-white pr-12 pl-12 text-base text-navy placeholder:text-brand-gray focus:border-navy focus:outline-none sm:text-sm"
            aria-label="ابحث عن منتج"
            autoFocus
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-brand-gray hover:bg-soft-gray"
              aria-label="مسح البحث"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        {query ? (
          <>
            <p className="mb-4 text-sm font-bold text-brand-gray">
              {results.length} نتيجة لـ: <span className="text-navy">&quot;{query}&quot;</span>
            </p>
            {results.length > 0 ? (
              <ProductGrid products={results} />
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl bg-white p-10 text-center shadow-sm">
                <SearchIcon className="mb-3 h-12 w-12 text-border-gray" />
                <h2 className="mb-2 text-lg font-bold text-navy">
                  لا توجد نتائج مطابقة
                </h2>
                <p className="mb-4 text-sm text-brand-gray">
                  جرب كلمات بحث أخرى أو تصفح الفئات.
                </p>
                <Link
                  href="/"
                  className="rounded-lg bg-navy px-4 py-2 text-sm font-bold text-white hover:bg-navy-dark"
                >
                  العودة للرئيسية
                </Link>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl bg-white p-10 text-center shadow-sm">
            <SearchIcon className="mb-3 h-12 w-12 text-border-gray" />
            <h2 className="mb-2 text-lg font-bold text-navy">ابحث في متجر مترو الفيصل</h2>
            <p className="text-sm text-brand-gray">
              اكتب اسم المنتج أو العلامة التجارية للبدء.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <>
      <Header />
      <Suspense fallback={<div className="min-h-screen bg-soft-gray" />}>
        <SearchContent />
      </Suspense>
      <Footer />
      <BottomNav />
    </>
  );
}
