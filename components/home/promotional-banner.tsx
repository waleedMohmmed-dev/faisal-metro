"use client";

import { Clock, Truck } from "lucide-react";
import { useSettings } from "@/context/settings-context";

export function PromotionalBanner() {
  const settings = useSettings();

  return (
    <section className="bg-white border-b border-border-gray px-3 pb-3 pt-2 sm:px-5">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 rounded-[18px] border-2 border-[#30343d] bg-white px-4 py-3 shadow-[0_2px_0_rgba(0,0,0,0.03)] sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-2.5">
        <div className="flex items-center gap-2">
          <Truck className="h-6 w-6 text-[#f3a20c] sm:h-7 sm:w-7" />
          <span className="text-sm font-extrabold text-navy sm:text-base">
            {settings.deliveryMessages.free_delivery_text}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#1261b9] sm:h-6 sm:w-6" />
          <span className="text-sm font-bold text-navy sm:text-base">
            {settings.deliveryMessages.time_text}
          </span>
        </div>
      </div>
    </section>
  );
}
