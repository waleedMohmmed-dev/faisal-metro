export type OrderStatus =
  | "pending_confirmation"
  | "confirmed"
  | "in_preparation"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_confirmation: "قيد التأكيد",
  confirmed: "تم التأكيد",
  in_preparation: "قيد التجهيز",
  out_for_delivery: "خرج للتوصيل",
  delivered: "مكتمل",
  cancelled: "ملغي",
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending_confirmation: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-blue-50 text-[#03327D] border-blue-200",
  in_preparation: "bg-indigo-50 text-indigo-800 border-indigo-200",
  out_for_delivery: "bg-purple-50 text-purple-800 border-purple-200",
  delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "pending_confirmation",
  "confirmed",
  "in_preparation",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

/**
 * Valid forward transitions for each order status.
 * `delivered` and `cancelled` are terminal states.
 */
export const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_confirmation: [
    "confirmed",
    "in_preparation",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ],
  confirmed: ["in_preparation", "out_for_delivery", "delivered", "cancelled"],
  in_preparation: ["out_for_delivery", "delivered", "cancelled"],
  out_for_delivery: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

export function isValidOrderStatus(value: string): value is OrderStatus {
  return value in ORDER_STATUS_LABELS;
}

export function normalizeEgyptianPhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("20") && digits.length >= 12) {
    return digits;
  }
  if (digits.startsWith("0") && digits.length >= 10) {
    return `2${digits}`;
  }
  return digits;
}

export function buildCustomerWhatsAppUrl(params: {
  phone: string;
  orderNumber: string;
  customerName: string;
  status: OrderStatus;
}): string {
  const intlPhone = normalizeEgyptianPhoneForWhatsApp(params.phone);
  const statusLabel = ORDER_STATUS_LABELS[params.status];
  const message = [
    `مرحباً ${params.customerName}،`,
    `بخصوص طلبك رقم *${params.orderNumber}* من مترو الفيصل:`,
    `حالة الطلب الحالية: *${statusLabel}*`,
    "شكراً لتسوقك معنا.",
  ].join("\n");

  return `https://wa.me/${intlPhone}?text=${encodeURIComponent(message)}`;
}
