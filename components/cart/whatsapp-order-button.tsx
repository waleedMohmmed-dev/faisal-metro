"use client";

import { useState, type FormEvent } from "react";
import { MessageCircle, Loader2, AlertCircle } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { buildOrderMessage, buildWhatsAppUrl, WHATSAPP_NUMBERS, type OrderPriceChange } from "@/lib/whatsapp";
import { formatPrice } from "@/lib/format-price";
import { toast } from "sonner";

export function WhatsAppOrderButton() {
  const { cartProducts, clearCart } = useCart();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [priceChanges, setPriceChanges] = useState<OrderPriceChange[] | null>(null);

  if (cartProducts.length === 0) return null;

  const handleOpenModal = () => {
    setErrorMsg(null);
    setPriceChanges(null);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isSubmitting) return;
    setModalOpen(false);
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg(null);
    setPriceChanges(null);

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setErrorMsg("يرجى إدخال اسم صحيح (حرفين على الأقل)");
      return;
    }

    const phoneRegex = /^0?1[0125][0-9]{8}$/;
    if (!phoneRegex.test(trimmedPhone)) {
      setErrorMsg("يرجى إدخال رقم هاتف مصري صحيح (مثال: 01012345678)");
      return;
    }

    setIsSubmitting(true);

    try {
      const itemsPayload = cartProducts.map((p) => ({
        productId: p.id,
        quantity: p.quantity,
        expectedPrice: p.price,
      }));

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: trimmedName,
          customerPhone: trimmedPhone,
          customerNotes: notes.trim(),
          items: itemsPayload,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error === "PRICE_CHANGED") {
          setPriceChanges(data.priceChanges);
          setErrorMsg(data.message);
        } else {
          setErrorMsg(data.message || data.error || "حدث خطأ أثناء حفظ الطلب");
        }
        setIsSubmitting(false);
        return;
      }

      // Success
      toast.success(`تم حفظ الطلب رقم ${data.orderNumber} بنجاح!`);
      clearCart();
      setModalOpen(false);

      // Open WhatsApp with primary number (default)
      const msg = buildOrderMessage(
        data.orderNumber,
        data.customerName,
        data.customerPhone,
        data.items,
        data.productSubtotal,
        data.customerNotes
      );
      const waUrl = buildWhatsAppUrl(WHATSAPP_NUMBERS[0].international, msg);
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      console.error("Checkout error:", err);
      setErrorMsg("تعذر الاتصال بالخادم، يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.");
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpenModal}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-navy-dark"
      >
        <MessageCircle className="h-5 w-5" />
        إتمام الطلب عبر واتساب
      </button>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="mb-4 text-xl font-extrabold text-navy">
              إتمام الطلب — مترو الفيصل
            </h2>
            <p className="mb-4 text-sm text-brand-gray">
              أدخل بيانات التوصيل لحفظ طلبك في النظام وإرساله مباشرة عبر واتساب.
            </p>

            {errorMsg && (
              <div className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="flex-1">
                  <p className="font-bold">{errorMsg}</p>
                  {priceChanges && priceChanges.length > 0 && (
                    <ul className="mt-2 space-y-1 text-xs">
                      {priceChanges.map((pc) => (
                        <li key={pc.productId}>
                          {pc.productName}: السعر السابق {formatPrice(pc.oldPrice)} ← السعر الحالي{" "}
                          <strong>{formatPrice(pc.newPrice)}</strong>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmitOrder} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-bold text-navy" htmlFor="customer-name">
                  الاسم الكامل <span className="text-red-500">*</span>
                </label>
                <input
                  id="customer-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: أحمد محمد"
                  className="h-11 w-full rounded-xl border border-border-gray bg-soft-gray px-4 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-navy" htmlFor="customer-phone">
                  رقم الهاتف (واتساب) <span className="text-red-500">*</span>
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01012345678"
                  className="h-11 w-full rounded-xl border border-border-gray bg-soft-gray px-4 text-right text-sm text-navy focus:border-navy focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-navy" htmlFor="customer-notes">
                  عنوان التوصيل / ملاحظات إضافية
                </label>
                <textarea
                  id="customer-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="العنوان بالتفصيل: الشارع، رقم العمارة، الدور، علامة مميزة..."
                  className="w-full rounded-xl border border-border-gray bg-soft-gray p-3 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between border-t border-border-gray pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={isSubmitting}
                  className="rounded-xl px-4 py-2.5 text-sm font-bold text-brand-gray hover:bg-soft-gray disabled:opacity-40"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 rounded-xl bg-navy px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-navy-dark disabled:opacity-40"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      جاري حفظ الطلب...
                    </>
                  ) : (
                    <>
                      <MessageCircle className="h-4 w-4" />
                      تأكيد الحفظ وإرسال واتساب
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
