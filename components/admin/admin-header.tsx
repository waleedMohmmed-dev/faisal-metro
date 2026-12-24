"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu, LogOut, User } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";

interface AdminHeaderProps {
  adminEmail: string;
  onMobileToggle: () => void;
}

const titles: Record<string, string> = {
  "/admin": "الرئيسية",
  "/admin/products": "المنتجات",
  "/admin/categories": "الفئات",
  "/admin/orders": "الطلبات",
  "/admin/settings": "إعدادات المتجر",
};

export function AdminHeader({ adminEmail, onMobileToggle }: AdminHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const pageTitle = titles[pathname] ?? "لوحة التحكم";

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
      await supabase.auth.signOut();
    } catch {
      // Ignore network errors — the redirect below clears the UI state.
    }
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header
      className="bg-white border-b border-gray-200 h-20 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30"
      dir="rtl"
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileToggle}
          className="lg:hidden p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors"
          aria-label="فتح القائمة الجانبية"
        >
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="text-xl sm:text-2xl font-black text-[#03327D] tracking-tight">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-700 max-w-[260px]">
          <User className="w-4 h-4 text-[#1261B9] shrink-0" />
          <span className="truncate" dir="ltr">
            {adminEmail}
          </span>
        </div>

        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors disabled:opacity-50"
          title="تسجيل الخروج"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">
            {isLoggingOut ? "جاري الخروج..." : "تسجيل الخروج"}
          </span>
        </button>
      </div>
    </header>
  );
}