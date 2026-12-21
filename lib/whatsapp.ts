import type { CartProduct } from "@/types/product";
import { formatPrice } from "./format-price";

export const WHATSAPP_NUMBERS = [
  { label: "الرقم الرئيسي", number: "01055822824", international: "201055822824" },
  { label: "الرقم الثانوي", number: "01115308010", international: "201115308010" },
];

export function buildOrderMessage(items: CartProduct[], subtotal: number, total: number): string {
  const lines: string[] = [];
  lines.push("🛒 *طلب جديد من مترو الفيصل*");
  lines.push("");
  lines.push("*المنتجات:*");
  items.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.name} — الكمية: ${item.quantity} × ${formatPrice(item.price)} = ${formatPrice(item.price * item.quantity)}`
    );
  });
  lines.push("");
  lines.push(`المجموع الفرعي: ${formatPrice(subtotal)}`);
  lines.push(`*الإجمالي: ${formatPrice(total)}*`);
  lines.push("");
  lines.push("شكراً لاختيارك مترو الفيصل 🛍️");
  return lines.join("\n");
}

export function buildWhatsAppUrl(internationalNumber: string, message: string): string {
  return `https://wa.me/${internationalNumber}?text=${encodeURIComponent(message)}`;
}
