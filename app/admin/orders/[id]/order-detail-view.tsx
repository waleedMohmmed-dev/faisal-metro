"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  MessageCircle,
  User,
  Phone,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Package,
} from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/format-price";
import {
  ALLOWED_STATUS_TRANSITIONS,
  buildCustomerWhatsAppUrl,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  type OrderStatus,
} from "@/lib/order-status";
import { updateOrderStatus, type AdminOrderDetail } from "../actions";

export function OrderDetailView({ order }: { order: AdminOrderDetail }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [currentStatus, setCurrentStatus] = useState<OrderStatus>(order.status);
  const [updatedAt, setUpdatedAt] = useState<string>(order.updated_at);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const allowedNext = ALLOWED_STATUS_TRANSITIONS[currentStatus] ?? [];

  const handleStatusChange = (nextStatus: OrderStatus) => {
    if (nextStatus === "cancelled") {
      setConfirmCancelOpen(true);
      return;
    }
    executeStatusUpdate(nextStatus);
  };

  const executeStatusUpdate = (nextStatus: OrderStatus) => {
    startTransition(async () => {
      const res = await updateOrderStatus(order.id, nextStatus, currentStatus);
      setConfirmCancelOpen(false);
      if (res.success && res.status) {
        setCurrentStatus(res.status);
        if (res.updatedAt) setUpdatedAt(res.updatedAt);
        toast.success(
          `تم تحديث حالة الطلب إلى «${ORDER_STATUS_LABELS[res.status]}».`
        );
        router.refresh();
      } else {
        toast.error(res.error ?? "تعذر تحديث حالة الطلب.");
      }
    });
  };

  const whatsAppUrl = buildCustomerWhatsAppUrl({
    phone: order.customer_phone,
    orderNumber: order.order_number,
    customerName: order.customer_name,
    status: currentStatus,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-gray-200">
        <div className="space-y-1">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1261B9] hover:underline mb-1"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            العودة إلى قائمة الطلبات
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-black text-[#03327D] tracking-tight" dir="ltr">
              {order.order_number}
            </h2>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-lg border text-xs font-bold ${ORDER_STATUS_STYLES[currentStatus]}`}
            >
              {ORDER_STATUS_LABELS[currentStatus]}
            </span>
          </div>
          <p className="text-xs text-gray-500 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            تاريخ الإنشاء:{" "}
            {new Date(order.created_at).toLocaleString("ar-EG", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
            {" — "}
            آخر تحديث:{" "}
            {new Date(updatedAt).toLocaleString("ar-EG", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-emerald-700 transition-colors self-start sm:self-auto"
        >
          <MessageCircle className="w-4 h-4" />
          تواصل مع العميل عبر واتساب
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Items */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-black text-[#03327D] flex items-center gap-2">
                <Package className="w-5 h-5" />
                المنتجات المطلوبة ({order.items.length})
              </h3>
              <span className="text-xs text-gray-500">
                الأسعار والأسماء محفوظة وقت الطلب
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3 font-bold">المنتج</th>
                    <th className="p-3 font-bold">سعر الوحدة</th>
                    <th className="p-3 font-bold">الكمية</th>
                    <th className="p-3 font-bold">الإجمالي الفرعي</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id} className="border-t border-gray-100">
                      <td className="p-3 font-bold text-[#03327D]">
                        {item.product_name}
                      </td>
                      <td className="p-3 text-gray-600 whitespace-nowrap">
                        {formatPrice(Number(item.unit_price))}
                      </td>
                      <td className="p-3 font-bold text-gray-800">
                        {item.quantity}
                      </td>
                      <td className="p-3 font-black text-[#03327D] whitespace-nowrap">
                        {formatPrice(Number(item.line_subtotal))}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-blue-50/50 border-t border-gray-200">
                  <tr>
                    <td colSpan={3} className="p-4 font-black text-[#03327D]">
                      إجمالي قيمة المنتجات
                    </td>
                    <td className="p-4 font-black text-lg text-[#03327D] whitespace-nowrap">
                      {formatPrice(Number(order.product_subtotal))}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Customer info + Status workflow */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-4">
            <h3 className="font-black text-[#03327D]">بيانات العميل</h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <User className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">الاسم</p>
                  <p className="font-bold text-gray-800">{order.customer_name}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">رقم الهاتف</p>
                  <p className="font-bold text-gray-800" dir="ltr">
                    {order.customer_phone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <FileText className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">العنوان / ملاحظات العميل</p>
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {order.customer_notes?.trim()
                      ? order.customer_notes
                      : "لا توجد ملاحظات مسجلة"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-4">
            <h3 className="font-black text-[#03327D]">تحديث حالة الطلب</h3>

            {allowedNext.length === 0 ? (
              <p className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-xl p-3">
                هذا الطلب في حالة نهائية («{ORDER_STATUS_LABELS[currentStatus]}»)
                ولا يمكن تعديل حالته لاحقاً.
              </p>
            ) : (
              <div className="space-y-2">
                {allowedNext.map((next) => {
                  const isCancel = next === "cancelled";
                  return (
                    <button
                      key={next}
                      type="button"
                      disabled={isPending}
                      onClick={() => handleStatusChange(next)}
                      className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold border transition-colors disabled:opacity-50 ${
                        isCancel
                          ? "border-red-200 text-red-700 bg-red-50 hover:bg-red-100"
                          : "border-gray-200 text-[#03327D] bg-white hover:bg-blue-50 hover:border-[#03327D]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : isCancel ? (
                          <AlertTriangle className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        تغيير إلى: {ORDER_STATUS_LABELS[next]}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cancel confirmation dialog */}
      {confirmCancelOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => (isPending ? null : setConfirmCancelOpen(false))}
            aria-hidden="true"
          />
          <div
            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-4"
            dir="rtl"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 shrink-0 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-black text-lg text-[#03327D]">
                  تأكيد إلغاء الطلب
                </h3>
                <p className="text-sm text-gray-600">
                  هل أنت متأكد من إلغاء الطلب{" "}
                  <span className="font-bold text-[#03327D]" dir="ltr">
                    {order.order_number}
                  </span>
                  ؟ لا يمكن التراجع عن الإلغاء بعد تأكيده، ولن يُحتسب ضمن
                  المبيعات المكتملة.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setConfirmCancelOpen(false)}
                disabled={isPending}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                تراجع
              </button>
              <button
                type="button"
                onClick={() => executeStatusUpdate("cancelled")}
                disabled={isPending}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-60"
              >
                {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                تأكيد الإلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
