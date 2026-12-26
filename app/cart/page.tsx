"use client";

import Link from "next/link";
import { ShoppingCart, ArrowRight, Trash2 } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { CartItemRow } from "@/components/cart/cart-item";
import { CartSummary } from "@/components/cart/cart-summary";
import { WhatsAppOrderButton } from "@/components/cart/whatsapp-order-button";
import { WhatsAppGroupBanner } from "@/components/home/whatsapp-group-banner";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { BottomNav } from "@/components/layout/bottom-nav";

export default function CartPage() {
  const { cartProducts, itemCount, isHydrated, clearCart } = useCart();

  return (
    <>
      <Header />
      <main className="min-h-screen bg-soft-gray">
        <div className="mx-auto max-w-7xl px-4 py-6 pb-24 md:pb-6">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h1 className="text-2xl font-extrabold text-navy">
              سلة التسوق
              {isHydrated && itemCount > 0 && (
                <span className="mr-2 text-base font-bold text-brand-gray">
                  ({itemCount} منتج)
                </span>
              )}
            </h1>
            {isHydrated && cartProducts.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-2 text-sm font-bold text-brand-gray hover:bg-white hover:text-navy"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                إفراغ السلة
              </button>
            )}
          </div>

          {!isHydrated ? (
            <div className="rounded-xl bg-white p-6 text-center text-brand-gray shadow-sm">
              جاري تحميل السلة...
            </div>
          ) : cartProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl bg-white p-10 text-center shadow-sm">
              <ShoppingCart className="mb-3 h-16 w-16 text-border-gray" />
              <h2 className="mb-2 text-lg font-bold text-navy">
                سلة التسوق فارغة
              </h2>
              <p className="mb-4 text-sm text-brand-gray">
                لم تقم بإضافة أي منتجات إلى السلة بعد.
              </p>
              <Link
                href="/"
                className="flex items-center gap-2 rounded-lg bg-navy px-4 py-2 text-sm font-bold text-white hover:bg-navy-dark"
              >
                <ArrowRight className="h-4 w-4" />
                متابعة التسوق
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-3 lg:col-span-2">
                {cartProducts.map((product) => (
                  <CartItemRow key={product.id} product={product} />
                ))}

                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-lg border border-border-gray bg-white px-4 py-2 text-sm font-bold text-navy hover:bg-soft-gray"
                >
                  <ArrowRight className="h-4 w-4" />
                  متابعة التسوق
                </Link>
              </div>

              <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                <CartSummary />
                <WhatsAppOrderButton />
                <WhatsAppGroupBanner />
                <p className="text-center text-xs text-brand-gray">
                  عند الضغط على إتمام الطلب، سيتم فتح واتساب مع ملخص الطلب لمراجعته قبل الإرسال.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <BottomNav />
    </>
  );
}
