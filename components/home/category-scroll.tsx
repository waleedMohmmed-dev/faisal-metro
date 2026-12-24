"use client";

import { useRef, useState, type MouseEvent, type TouchEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCatalog } from "@/context/catalog-context";
import { countByCategory, isCategoryVisible } from "@/lib/catalog-search";

// Preserved static product-photo map for the category strip tiles. These keep
// the exact same images the storefront used before; category `image_url`
// values in the DB are not duplicated here, and the existing Vercel-hosted
// public/ image paths remain the source of truth.
const categoryImages: Record<string, string> = {
  offers: "/images/products/juhayna-milk-full.png",
  "fruits-vegetables": "/images/products/apple.png",
  bakery: "/images/products/edita-bake-rolz.png",
  "meat-poultry-seafood": "/images/products/chicken.png",
  "ready-to-eat": "/images/products/edita-molto-xxl.png",
  "dairy-eggs": "/images/products/juhayna-yogurt-plain.png",
  "fresh-food": "/images/products/cucumber.png",
  beverages: "/images/products/almarai-juice-mango.png",
  "ice-cream": "/images/products/edita-freska-vanilla.png",
  "snacks-chocolate": "/images/products/edita-twinkies.png",
  milk: "/images/products/almarai-milk-fresh.png",
  "frozen-food": "/images/products/potato.png",
};

export function CategoryScroll() {
  const { products, categories } = useCatalog();
  const counts = countByCategory(products);
  const availableCategories = categories.filter((category) =>
    isCategoryVisible(category, counts)
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    setStartX(e.pageX - (scrollRef.current?.offsetLeft || 0));
    setScrollLeft(scrollRef.current?.scrollLeft || 0);
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - (scrollRef.current?.offsetLeft || 0);
    const walk = (x - startX) * 2;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    setStartX(e.touches[0].pageX - (scrollRef.current?.offsetLeft || 0));
    setScrollLeft(scrollRef.current?.scrollLeft || 0);
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (!scrollRef.current) return;
    const x = e.touches[0].pageX - (scrollRef.current?.offsetLeft || 0);
    const walk = (x - startX) * 2;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  return (
    <section className="bg-white border-b border-border-gray py-4">
      <div className="mx-auto max-w-7xl px-3 sm:px-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-black text-navy md:text-2xl">
            تسوق حسب الفئة
          </h2>
          <Link
            href="/categories"
            className="text-sm font-bold text-royal hover:text-navy"
          >
            عرض جميع الفئات
          </Link>
        </div>

        <div className="relative group">
          <button
            type="button"
            onClick={() => scroll("right")}
            className="absolute left-0 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg border border-border-gray text-navy opacity-0 group-hover:opacity-100 transition-opacity hover:bg-soft-gray hidden md:flex"
            aria-label="السابق"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => scroll("left")}
            className="absolute right-0 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg border border-border-gray text-navy opacity-0 group-hover:opacity-100 transition-opacity hover:bg-soft-gray hidden md:flex"
            aria-label="التالي"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            ref={scrollRef}
            className="grid grid-cols-3 gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide md:grid-cols-4 lg:grid-cols-6"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
          >
            {availableCategories.map((category) => {
              const image = category.image?.startsWith("http")
                ? category.image
                : (categoryImages[category.slug] ??
                  (category.image || undefined) ??
                  products.find((product) => product.categoryId === category.id && product.image)
                    ?.image);

              return (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="flex-shrink-0 snap-start"
                >
                  <div className="flex flex-col items-center">
                    <div className="relative h-24 w-24 overflow-hidden rounded-xl bg-soft-gray sm:h-32 sm:w-32">
                      {image && (
                        <Image
                          src={image}
                          alt=""
                          fill
                          sizes="(min-width: 640px) 128px, 96px"
                          className="object-contain p-3 sm:p-4"
                        />
                      )}
                    </div>
                    <span className="mt-2 text-center text-xs font-bold text-navy sm:text-sm">
                      {category.name}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
