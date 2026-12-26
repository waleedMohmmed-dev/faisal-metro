"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/format-price";

export function HomeCartBar() {
  const { itemCount, subtotal, isHydrated } = useCart();

  return (
    <Link
      href="/cart"
      className="fixed inset-x-0 bottom-0 z-50 hidden border-t border-border-gray bg-white px-3 py-3 shadow-[0_-2px_10px_rgba(0,0,0,0.08)] md:block"
      aria-label={`سلة التسوق، ${itemCount} منتجات، ${formatPrice(subtotal)}`}
    >
      <span className="mx-auto flex max-w-7xl items-center justify-between gap-3 text-sm font-extrabold text-navy">
        <span>
          {isHydrated
            ? itemCount > 0
              ? `سلة التسوق · ${itemCount} منتجات · ${formatPrice(subtotal)}`
              : "ابدأ التسوق وأضف منتجات إلى سلتك"
            : "جاري تحميل السلة..."}
        </span>
        <ShoppingBag className="h-5 w-5 shrink-0" aria-hidden="true" />
      </span>
    </Link>
  );
}
