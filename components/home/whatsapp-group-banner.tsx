"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useSettings } from "@/context/settings-context";

export function WhatsAppGroupBanner() {
  const settings = useSettings();

  return (
    <section className="@container bg-white border-b border-border-gray px-3 py-4 sm:px-5">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 rounded-2xl border-2 border-[#25D366] bg-gradient-to-l from-[#25D366]/10 to-[#128C7E]/10 px-4 py-4 shadow-sm sm:px-6 sm:py-5 @sm:flex-row @sm:items-center @sm:justify-between @sm:gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] sm:h-14 sm:w-14">
            <MessageCircle className="h-6 w-6 text-white sm:h-7 sm:w-7" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-extrabold text-navy sm:text-lg">
              انضم لجروب مترو الفيصل على واتساب
            </h3>
            <p className="text-xs text-brand-gray sm:text-sm">
              تابع أحدث العروض والمنتجات!
            </p>
          </div>
        </div>
        <Link
          href={settings.whatsappGroupUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex shrink-0 items-center justify-center gap-2 self-start whitespace-nowrap rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#128C7E] sm:px-5 sm:py-3 sm:text-base @sm:self-auto"
        >
          <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
          انضم الآن
        </Link>
      </div>
    </section>
  );
}
