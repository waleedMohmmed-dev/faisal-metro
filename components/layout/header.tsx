"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Image from "next/image";
import { Search, ShoppingCart, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { siteInfo } from "@/data/site-info";

export function Header() {
  const router = useRouter();
  const { itemCount } = useCart();
  const [query, setQuery] = useState("");

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/search?q=${encodeURIComponent(value)}` : "/search");
  };

  return (
    <header className="sticky top-0 z-40 bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 sm:px-5">
        <Link href="/" className="shrink-0">
          <Image
            src="/images/logo/logo_market.jpg"
            alt={siteInfo.brandFull}
            width={64}
            height={64}
            sizes="(min-width: 640px) 64px, 56px"
            className="h-14 w-14 object-contain sm:h-16 sm:w-16"
          />
        </Link>

        <form onSubmit={handleSearch} className="relative flex-1">
          <Search className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#777777]" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث في مترو ماركت"
            className="h-12 w-full rounded-full border-2 border-border-gray bg-soft-gray pr-12 pl-4 text-right text-base text-navy placeholder:text-brand-gray shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:border-navy focus:bg-white focus:outline-none sm:text-sm"
            aria-label="ابحث في مترو ماركت"
          />
        </form>

        <Link
          href="/admin"
          className="flex h-12 shrink-0 items-center gap-1.5 rounded-full border-2 border-border-gray bg-white px-3 text-xs font-bold text-navy transition-colors hover:border-navy"
          aria-label="ادمن بانل"
        >
          <ShieldCheck className="h-4 w-4" />
          <span className="max-sm:hidden">Admin Panel</span>
        </Link>

        <Link
          href="/cart"
          className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-border-gray bg-white text-navy"
          aria-label="السلة"
        >
          <ShoppingCart className="h-5 w-5" />
          {itemCount > 0 && (
            <span className="absolute -left-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-navy px-1 text-xs font-bold text-white">
              {itemCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
