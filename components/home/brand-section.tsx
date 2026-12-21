import { ShieldCheck, Clock, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { siteInfo } from "@/data/site-info";

export function BrandSection() {
  const features = [
    {
      icon: ShieldCheck,
      title: "أجود أنواع منتجات الألبان",
      description: "منتجات ألبان طازجة وعالية الجودة يومياً.",
    },
    {
      icon: ShoppingBag,
      title: "كل احتياجات بيتك في مكان واحد",
      description: "تشكيلة واسعة من المنتجات الغذائية والمنزلية.",
    },
    {
      icon: Clock,
      title: "خدمة 24 ساعة",
      description: "نحن هنا لخدمتك في أي وقت على مدار الساعة.",
    },
  ];

  return (
    <section className="bg-soft-gray py-10">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/images/logo/logo_market.jfif"
            alt={siteInfo.brandFull}
            width={128}
            height={128}
            sizes="128px"
            className="mb-4 h-28 w-28 rounded-full bg-white object-contain shadow-md"
          />
          <h2 className="mb-2 text-2xl font-extrabold text-navy md:text-3xl">
            {siteInfo.brandFull}
          </h2>
          <p className="mb-8 max-w-2xl text-sm text-brand-gray md:text-base">
            {siteInfo.description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="flex flex-col items-center rounded-2xl bg-white p-6 text-center shadow-sm"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-navy text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mb-1 text-base font-bold text-navy">{f.title}</h3>
                <p className="text-sm text-brand-gray">{f.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
