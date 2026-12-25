import { formatPrice } from "./format-price";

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

/**
 * Normalize an Egyptian phone number to WhatsApp international format (no "+").
 * Accepts local ("01012345678") and international ("201012345678") inputs.
 * Returns null when the result is not a valid Egyptian mobile number.
 */
export function normalizeWhatsAppNumber(value: string): string | null {
  let digits = value.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) {
    digits = `20${digits.slice(1)}`;
  } else if (/^1[0125][0-9]{8}$/.test(digits)) {
    digits = `20${digits}`;
  }
  return /^201[0125][0-9]{8}$/.test(digits) ? digits : null;
}

/** Plain WhatsApp chat link for a store number (no prefilled message). */
export function buildWhatsAppContactUrl(phoneNumber: string): string | null {
  const international = normalizeWhatsAppNumber(phoneNumber);
  return international ? `https://wa.me/${international}` : null;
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

/** Build a wa.me URL with a prefilled message, or null for an invalid number. */
export function buildWhatsAppUrl(
  phoneNumber: string,
  message: string
): string | null {
  const international = normalizeWhatsAppNumber(phoneNumber);
  if (!international) return null;
  return `https://wa.me/${international}?text=${encodeURIComponent(message)}`;
}
