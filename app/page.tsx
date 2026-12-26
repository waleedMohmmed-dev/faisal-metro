import { cacheLife } from "next/cache";
import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { BottomNav } from "@/components/layout/bottom-nav";
import { CategoryScroll } from "@/components/home/category-scroll";
import { PromotionalBanner } from "@/components/home/promotional-banner";
import { PromotionalSlider } from "@/components/home/promotional-slider";
import { WhatsAppGroupBanner } from "@/components/home/whatsapp-group-banner";
import { ProductSection } from "@/components/home/product-section";
import { getMostRequested, getAllProducts } from "@/lib/catalog";
import { HomeCartBar } from "@/components/home/home-cart-bar";

export default function HomePage() {
  return (
    <div className="pb-24 md:pb-14">
      <Header />
      <main className="pb-14">
        <PromotionalSlider />
        <PromotionalBanner />
        <Suspense fallback={null}>
          <HomeContent />
        </Suspense>
      </main>
      <HomeCartBar />
      <Footer />
      <BottomNav />
    </div>
  );
}

async function HomeContent() {
  "use cache";
  cacheLife("minutes");
  const [products, mostRequested] = await Promise.all([
    getAllProducts(),
    getMostRequested(),
  ]);

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 10);
  const mostRequestedTop = mostRequested.slice(0, 10);
  const offers = products.filter((p) => p.isOnSale).slice(0, 10);
  const byCategory = (categoryId: string) =>
    products.filter((p) => p.categoryId === categoryId).slice(0, 10);
  const dairy = byCategory("cat-dairy-eggs");
  const freshFood = byCategory("cat-fresh-food");
  const beverages = byCategory("cat-beverages");
  const snacks = byCategory("cat-snacks-chocolate");
  const bakery = byCategory("cat-bakery");
  const meat = byCategory("cat-meat-poultry-seafood");
  const frozen = byCategory("cat-frozen-food");

  return (
    <>
      <CategoryScroll />
      <WhatsAppGroupBanner />
      <ProductSection title="منتجات الألبان" products={dairy} viewAllHref="/categories/dairy-eggs" isFirst />
      <ProductSection title="الأكثر مبيعًا" products={bestSellers} viewAllHref="/categories" />
      <ProductSection title="المنتجات الأكثر طلبًا" products={mostRequestedTop} viewAllHref="/categories" />
      <ProductSection title="عروض مترو الفيصل" products={offers} viewAllHref="/categories/offers" />
      <ProductSection title="الأرز والمكرونة" products={freshFood} viewAllHref="/categories/fresh-food" />
      <ProductSection title="المشروبات والعصائر" products={beverages} viewAllHref="/categories/beverages" />
      <ProductSection title="السناكس والحلويات" products={snacks} viewAllHref="/categories/snacks-chocolate" />
      <ProductSection title="المخبوزات" products={bakery} viewAllHref="/categories/bakery" />
      <ProductSection title="اللحوم والدواجن" products={meat} viewAllHref="/categories/meat-poultry-seafood" />
      <ProductSection title="الأطعمة المجمدة" products={frozen} viewAllHref="/categories/frozen-food" />
    </>
  );
}
