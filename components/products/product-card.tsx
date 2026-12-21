"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types/product";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import { SmartImage } from "@/components/ui/smart-image";
import { ProductQuantity } from "./product-quantity";
import { Badge } from "@/components/ui/badge";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addToCart, increaseQuantity, decreaseQuantity, getQuantity } =
    useCart();
  const quantity = getQuantity(product.id);

  const handleAdd = () => {
    addToCart(product);
    toast.success(`تمت إضافة ${product.name} إلى السلة`);
  };

  return (
    <div
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border border-border-gray bg-white transition-shadow hover:shadow-md",
        className
      )}
    >
      <Link href={`/products/${product.slug}`} className="relative block">
        <div className="aspect-square w-full overflow-hidden bg-soft-gray">
          <SmartImage
            src={product.image}
            alt={product.name}
            label={product.name}
            className="h-full w-full transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        {product.isOnSale && product.previousPrice && (
          <Badge variant="accent" className="absolute right-2 top-2">
            عرض خاص
          </Badge>
        )}
        {!product.isAvailable && (
          <Badge variant="secondary" className="absolute left-2 top-2">
            غير متوفر
          </Badge>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link href={`/products/${product.slug}`} className="line-clamp-2">
          <h3 className="text-sm font-bold leading-snug text-navy hover:text-royal">
            {product.name}
          </h3>
        </Link>
        {product.brand && (
          <p className="text-xs text-brand-gray">{product.brand}</p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="flex flex-col">
            <span className="text-base font-extrabold text-navy">
              {formatPrice(product.price)}
            </span>
            {product.isOnSale && product.previousPrice && (
              <span className="text-xs text-brand-gray line-through">
                {formatPrice(product.previousPrice)}
              </span>
            )}
          </div>

          {quantity > 0 ? (
            <ProductQuantity
              quantity={quantity}
              onIncrease={() => increaseQuantity(product.id)}
              onDecrease={() => decreaseQuantity(product.id)}
              className="w-28"
            />
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              disabled={!product.isAvailable}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-white transition-colors hover:bg-navy-dark disabled:opacity-40"
              aria-label={`إضافة ${product.name} إلى السلة`}
            >
              <ShoppingCart className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
