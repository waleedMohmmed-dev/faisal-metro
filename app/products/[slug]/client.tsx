"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, Home, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { getProductBySlug, getProductsByCategory } from "@/data/products";
import { getCategoryById } from "@/data/categories";
import { formatPrice } from "@/lib/format-price";
import { useCart } from "@/context/cart-context";
import { SmartImage } from "@/components/ui/smart-image";
import { ProductQuantity } from "@/components/products/product-quantity";
import { ProductCard } from "@/components/products/product-card";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";

interface ProductDetailsClientProps {
  slug: string;
  notFound?: boolean;
}

export function ProductDetailsClient({ slug, notFound }: ProductDetailsClientProps) {
  const product = notFound ? null : getProductBySlug(slug);
  const { addToCart, increaseQuantity, decreaseQuantity, getQuantity } = useCart();
  const [selectedQty, setSelectedQty] = useState(1);

  if (!product) {
    return (
      <>
        <Header />
        <main className="flex min-h-screen flex-col items-center justify-center bg-soft-gray p-4 text-center">
          <h1 className="mb-2 text-2xl font-extrabold text-navy">المنتج غير موجود</h1>
          <p className="mb-4 text-brand-gray">عذراً، المنتج المطلوب غير متوفر.</p>
          <Link
            href="/"
            className="rounded-lg bg-navy px-4 py-2 text-sm font-bold text-white"
          >
            العودة للرئيسية
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  const category = getCategoryById(product.categoryId);
  const cartQty = getQuantity(product.id);
  const relatedProducts = getProductsByCategory(product.categoryId)
    .filter((p) => p.id !== product.id)
    .slice(0, 8);

  const handleAdd = () => {
    for (let i = 0; i < selectedQty; i++) {
      addToCart(product);
    }
    toast.success(`تمت إضافة ${selectedQty} × ${product.name} إلى السلة`);
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-soft-gray">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <nav
            className="mb-4 flex flex-wrap items-center gap-1 text-sm text-brand-gray"
            aria-label="مسار التنقل"
          >
            <Link href="/" className="flex items-center gap-1 hover:text-navy">
              <Home className="h-4 w-4" />
              الرئيسية
            </Link>
            <ChevronLeft className="h-4 w-4" />
            {category && (
              <>
                <Link
                  href={`/categories/${category.slug}`}
                  className="hover:text-navy"
                >
                  {category.name}
                </Link>
                <ChevronLeft className="h-4 w-4" />
              </>
            )}
            <span className="font-bold text-navy">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="overflow-hidden rounded-2xl bg-white p-4 shadow-sm">
              <div className="aspect-square w-full overflow-hidden rounded-xl bg-soft-gray">
                <SmartImage
                  src={product.image}
                  alt={product.name}
                  label={product.name}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="h-full w-full"
                  priority={true}
                />
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h1 className="text-2xl font-extrabold text-navy">
                  {product.name}
                </h1>
                {product.isOnSale && product.previousPrice && (
                  <Badge variant="accent">عرض خاص</Badge>
                )}
              </div>

              {product.brand && (
                <p className="text-sm text-brand-gray">العلامة التجارية: {product.brand}</p>
              )}

              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-navy">
                  {formatPrice(product.price)}
                </span>
                {product.isOnSale && product.previousPrice && (
                  <span className="text-base text-brand-gray line-through">
                    {formatPrice(product.previousPrice)}
                  </span>
                )}
                <span className="text-sm text-brand-gray">/ {product.unit}</span>
              </div>

              <p className="leading-relaxed text-brand-gray">
                {product.description}
              </p>

              <div className="mt-2 flex items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    product.isAvailable
                      ? "bg-soft-gray text-navy"
                      : "bg-border-gray text-brand-gray"
                  }`}
                >
                  {product.isAvailable ? "متوفر" : "غير متوفر"}
                </span>
              </div>

              <div className="mt-auto space-y-4 pt-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-navy">الكمية:</span>
                  {cartQty > 0 ? (
                    <ProductQuantity
                      quantity={cartQty}
                      onIncrease={() => increaseQuantity(product.id)}
                      onDecrease={() => decreaseQuantity(product.id)}
                      className="w-32"
                    />
                  ) : (
                    <ProductQuantity
                      quantity={selectedQty}
                      onIncrease={() => setSelectedQty((q) => q + 1)}
                      onDecrease={() => setSelectedQty((q) => Math.max(1, q - 1))}
                      className="w-32"
                    />
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={!product.isAvailable}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-navy-dark disabled:opacity-40"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {cartQty > 0 ? "إضافة المزيد إلى السلة" : "أضف إلى السلة"}
                </button>
              </div>
            </div>
          </div>

          {relatedProducts.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-4 text-xl font-extrabold text-navy md:text-2xl">
                منتجات ذات صلة
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
