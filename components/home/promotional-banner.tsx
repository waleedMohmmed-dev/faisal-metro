import { CheckCircle2, Truck } from "lucide-react";

export function PromotionalBanner() {
  return (
    <section className="bg-white px-3 pb-3 pt-2 sm:px-5">
      <div className="mx-auto flex max-w-7xl items-center justify-between rounded-[18px] border-2 border-[#30343d] bg-white px-3 py-2.5 shadow-[0_2px_0_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-2">
          <Truck className="h-7 w-7 text-[#f3a20c]" />
          <span className="text-sm font-extrabold text-navy sm:text-base">توصيل مجاني على طلبك</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold text-navy sm:text-base">تم استخدامه</span>
          <CheckCircle2 className="h-6 w-6 fill-[#0d9b61] text-white" />
        </div>
      </div>
    </section>
  );
}
