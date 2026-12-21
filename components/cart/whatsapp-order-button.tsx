"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { useCart } from "@/context/cart-context";
import {
  buildOrderMessage,
  buildWhatsAppUrl,
  WHATSAPP_NUMBERS,
} from "@/lib/whatsapp";

export function WhatsAppOrderButton() {
  const { cartProducts, subtotal, total } = useCart();
  const [open, setOpen] = useState(false);

  const handleOrder = (international: string) => {
    const message = buildOrderMessage(cartProducts, subtotal, total);
    const url = buildWhatsAppUrl(international, message);
    window.open(url, "_blank", "noopener,noreferrer");
    setOpen(false);
  };

  if (cartProducts.length === 0) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-navy-dark"
      >
        <MessageCircle className="h-5 w-5" />
        إتمام الطلب عبر واتساب
      </button>

      {open && (
        <div className="absolute inset-x-0 bottom-full z-10 mb-2 overflow-hidden rounded-xl border border-border-gray bg-white shadow-lg">
          <p className="border-b border-border-gray px-4 py-2 text-xs font-bold text-brand-gray">
            اختر رقم الواتساب
          </p>
          {WHATSAPP_NUMBERS.map((n) => (
            <button
              key={n.international}
              type="button"
              onClick={() => handleOrder(n.international)}
              className="flex w-full items-center justify-between px-4 py-3 text-sm hover:bg-soft-gray"
            >
              <span className="font-bold text-navy">{n.label}</span>
              <span className="text-brand-gray" dir="ltr">
                {n.number}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
