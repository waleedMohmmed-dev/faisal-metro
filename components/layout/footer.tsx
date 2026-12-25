"use client";

import Link from "next/link";
import Image from "next/image";
import { Phone, MapPin, Clock, ExternalLink, MessageCircle } from "lucide-react";
import { siteInfo } from "@/data/site-info";
import { useCatalog } from "@/context/catalog-context";
import { useSettings } from "@/context/settings-context";
import { buildWhatsAppContactUrl } from "@/lib/whatsapp";

const CURRENT_YEAR = "2026";

export function Footer() {
  const { categories } = useCatalog();
  const settings = useSettings();
  const mainCategories = categories.slice(0, 6);
  const primaryWa = settings.whatsappNumbers.primary;
  const secondaryWa = settings.whatsappNumbers.secondary;
  const primaryWaHref = buildWhatsAppContactUrl(
    primaryWa.international || primaryWa.number
  );
  const secondaryWaHref = buildWhatsAppContactUrl(
    secondaryWa.international || secondaryWa.number
  );

  return (
    <footer className="mt-auto bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Image
                src="/images/logo/logo_market.jpg"
                alt={siteInfo.brandFull}
                width={96}
                height={96}
                sizes="(min-width: 640px) 96px, 64px"
                className="h-16 w-16 shrink-0 rounded-full bg-white object-contain sm:h-24 sm:w-24"
              />
              <div>
                <p className="text-lg font-extrabold">{siteInfo.brandFull}</p>
                <p className="text-xs text-white/70">سوبر ماركت</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-white/80">
              {siteInfo.description}
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-base font-bold">روابط سريعة</h3>
            <ul className="space-y-2 text-sm text-white/80">
              <li><Link href="/" className="hover:text-white">الرئيسية</Link></li>
              <li><Link href="/categories/offers" className="hover:text-white">العروض</Link></li>
              <li><Link href="/search" className="hover:text-white">البحث</Link></li>
              <li><Link href="/cart" className="hover:text-white">سلة التسوق</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-base font-bold">الفئات الرئيسية</h3>
            <ul className="space-y-2 text-sm text-white/80">
              {mainCategories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/categories/${c.slug}`}
                    className="hover:text-white"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 text-sm text-white/80">
            <h3 className="mb-4 text-base font-bold text-white">تواصل معنا</h3>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/70" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-white/70" />
              <a href={`tel:${settings.landline}`} className="hover:text-white" dir="ltr">
                {settings.landline}
              </a>
            </div>
            {primaryWaHref && (
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 shrink-0 text-white/70" />
                <a
                  href={primaryWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                  dir="ltr"
                >
                  {primaryWa.number}
                </a>
              </div>
            )}
            {secondaryWaHref && (
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 shrink-0 text-white/70" />
                <a
                  href={secondaryWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                  dir="ltr"
                >
                  {secondaryWa.number}
                </a>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-white/70" />
              <span>{settings.workingHours}</span>
            </div>
            <a
              href={settings.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-3 py-1.5 text-sm font-bold text-white hover:bg-[#128C7E]"
            >
              <MessageCircle className="h-4 w-4" />
              انضم لجروب مترو الفيصل
            </a>
            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20"
            >
              <ExternalLink className="h-4 w-4" />
              صفحة الفيسبوك
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-white/15 pt-6 text-center text-xs text-white/60">
          © {CURRENT_YEAR} {siteInfo.brandFull}. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}
