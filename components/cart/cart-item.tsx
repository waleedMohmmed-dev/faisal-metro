"use client";

import { Trash2 } from "lucide-react";
import type { CartProduct } from "@/types/product";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/format-price";
import { ProductQuantity } from "@/components/products/product-quantity";
import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";

interface CartItemRowProps {
  product: CartProduct;
}

export function CartItemRow({ product }: CartItemRowProps) {
  const { increaseQuantity, decreaseQuantity, removeFromCart } = useCart();

  return (
    <div className="flex gap-3 rounded-xl border border-border-gray bg-white p-3">
      <Link
        href={`/products/${product.slug}`}
        className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-soft-gray"
      >
        <SmartImage
          src={product.image}
          alt={product.name}
          label={product.name}
          sizes="80px"
          className="h-full w-full"
        />
      </Link>
      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              href={`/products/${product.slug}`}
              className="text-sm font-bold text-navy hover:text-royal"
            >
              {product.name}
            </Link>
            {product.brand && (
              <p className="text-xs text-brand-gray">{product.brand}</p>
            )}
            <p className="mt-1 text-xs text-brand-gray">
              {formatPrice(product.price)} / {product.unit}
            </p>
          </div>
          <button
            type="button"
            onClick={() => removeFromCart(product.id)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-brand-gray hover:bg-soft-gray hover:text-navy"
            aria-label="حذف المنتج"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-auto flex items-center justify-between">
          <ProductQuantity
            quantity={product.quantity}
            onIncrease={() => increaseQuantity(product.id)}
            onDecrease={() => decreaseQuantity(product.id)}
            className="w-28"
          />
          <span className="text-sm font-extrabold text-navy">
            {formatPrice(product.price * product.quantity)}
          </span>
        </div>
      </div>
    </div>
  );
}
