import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Product } from "@/types/product";
import { ProductCard } from "@/components/products/product-card";

interface ProductSectionProps {
  title: string;
  products: Product[];
  viewAllHref?: string;
  isFirst?: boolean;
}

export function ProductSection({ title, products, viewAllHref, isFirst = false }: ProductSectionProps) {
  if (products.length === 0) return null;

  return (
    <section className={`bg-white py-6 ${!isFirst ? 'border-t border-border-gray' : ''}`}>
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-navy md:text-2xl">{title}</h2>
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="flex items-center gap-1 text-sm font-bold text-royal hover:text-navy"
            >
              عرض الكل
              <ChevronLeft className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* Horizontal scroll on mobile, grid on desktop */}
        <div className="md:hidden">
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
            {products.map((product) => (
              <div key={product.id} className="w-40 shrink-0">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>

        <div className="hidden md:grid md:grid-cols-4 lg:grid-cols-5 gap-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
