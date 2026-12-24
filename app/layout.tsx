import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { Tajawal } from "next/font/google";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/react";
import { CatalogProvider } from "@/context/catalog-context";
import { CartProvider } from "@/context/cart-context";
import { SettingsProvider } from "@/context/settings-context";
import { getCategories, getAllProducts } from "@/lib/catalog";
import { getPublicStoreSettings } from "@/lib/store-settings";
import { siteInfo } from "@/data/site-info";
import "./globals.css";

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic"],
  weight: ["400", "500", "700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: {
    default: `${siteInfo.brandName} | سوبر ماركت في الإسكندرية`,
    template: `%s | ${siteInfo.brandName}`,
  },
  description: siteInfo.description,
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: siteInfo.brandName,
    title: `${siteInfo.brandName} | سوبر ماركت في الإسكندرية`,
    description: siteInfo.description,
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  "use cache";
  cacheLife("minutes");
  const [products, categories, settings] = await Promise.all([
    getAllProducts().catch(() => []),
    getCategories().catch(() => []),
    getPublicStoreSettings(),
  ]);

  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${tajawal.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-navy">
        <SettingsProvider settings={settings}>
          <CatalogProvider products={products} categories={categories}>
            <CartProvider>
              {children}
              <Toaster
                position="top-center"
                dir="rtl"
                toastOptions={{
                  style: {
                    background: "#03327D",
                    color: "#FFFFFF",
                    fontFamily: "var(--font-tajawal)",
                  },
                }}
              />
            </CartProvider>
          </CatalogProvider>
        </SettingsProvider>
        <Analytics />
      </body>
    </html>
  );
}
