"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Grid, Search, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/cart-context";

export function BottomNav() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const navItems = [
    { href: "/", icon: Home, label: "الرئيسية" },
    { href: "/categories", icon: Grid, label: "الفئات" },
    { href: "/search", icon: Search, label: "البحث" },
    { href: "/cart", icon: ShoppingCart, label: "السلة" },
  ];
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-border-gray bg-white md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {navItems.map((item) => {
        const isActive =
          item.href === "/" ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-xl ${
              isActive ? "bg-soft-gray" : "hover:bg-soft-gray"
            }`}
          >
            <item.icon
              className={`h-6 w-6 ${isActive ? "text-navy" : "text-brand-gray"}`}
            />
            <span
              className={`text-xs font-bold ${isActive ? "text-navy" : "text-brand-gray"}`}
            >
              {item.label}
            </span>
            {item.href === "/cart" && itemCount > 0 && (
              <span className="absolute right-2 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-navy px-1 text-xs font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}