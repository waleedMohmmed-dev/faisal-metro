import { formatPrice } from "./format-price";

export const WHATSAPP_NUMBERS = [
  { label: "الرقم الرئيسي", number: "01055822824", international: "201055822824" },
  { label: "الرقم الثانوي", number: "01115308010", international: "201115308010" },
];

/** One order line as returned by the `create_order_with_items` RPC. */
export interface OrderLineItem {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineSubtotal: number;
}

/** One price-change entry as returned on a `PRICE_CHANGED` RPC response. */
export interface OrderPriceChange {
  productId: string;
  productName: string;
  oldPrice: number;
  newPrice: number;
}

export function buildOrderMessage(
  orderNumber: string,
  customerName: string,
  customerPhone: string,
  items: OrderLineItem[],
  subtotal: number,
  notes?: string
): string {
  const lines: string[] = [];
  lines.push("🛒 *طلب جديد من مترو الفيصل*");
  lines.push(`رقم الطلب: *${orderNumber}*`);
  lines.push("");
  lines.push(`👤 *العميل:* ${customerName}`);
  lines.push(`📞 *الهاتف:* ${customerPhone}`);
  lines.push("");
  lines.push("*المنتجات:*");
  items.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.productName} — الكمية: ${item.quantity} × ${formatPrice(item.unitPrice)} = ${formatPrice(item.lineSubtotal)}`
    );
  });
  lines.push("");
  lines.push(`*إجمالي الطلب: ${formatPrice(subtotal)}*`);
  if (notes) {
    lines.push("");
    lines.push(`📝 *ملاحظات:* ${notes}`);
  }
  lines.push("");
  lines.push("شكراً لاختيارك مترو الفيصل 🛍️");
  return lines.join("\n");
}

export function buildWhatsAppUrl(internationalNumber: string, message: string): string {
  return `https://wa.me/${internationalNumber}?text=${encodeURIComponent(message)}`;
}
