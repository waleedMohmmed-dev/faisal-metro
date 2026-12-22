"use client";

import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/format-price";

export function CartSummary() {
  const { subtotal, total } = useCart();

  return (
    <div className="rounded-xl border border-border-gray bg-white p-4">
      <h3 className="mb-4 text-lg font-extrabold text-navy">ملخص الطلب</h3>
      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-brand-gray">المجموع الفرعي</span>
          <span className="font-bold text-navy">{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-brand-gray">التوصيل</span>
          <span className="font-bold text-navy">مجاني عند 1000 جنيه</span>
        </div>
        <div className="rounded-lg bg-soft-gray px-3 py-2 text-xs text-brand-gray">
          مدة التوصيل: 20-30 دقيقة
        </div>
        <div className="border-t border-border-gray pt-3">
          <div className="flex justify-between">
            <span className="font-bold text-navy">الإجمالي</span>
            <span className="font-extrabold text-navy">{formatPrice(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
