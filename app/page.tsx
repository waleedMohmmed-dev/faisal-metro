import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CategoryScroll } from "@/components/home/category-scroll";
import { PromotionalBanner } from "@/components/home/promotional-banner";
import { PromotionalSlider } from "@/components/home/promotional-slider";
import { WhatsAppGroupBanner } from "@/components/home/whatsapp-group-banner";
import { ProductSection } from "@/components/home/product-section";
import { getBestSellers, getOnSale, getProductsByCategory } from "@/data/products";
import { getMostRequested } from "@/data/most-requested";
import { HomeCartBar } from "@/components/home/home-cart-bar";

export default function HomePage() {
  const bestSellers = getBestSellers().slice(0, 10);
  const mostRequested = getMostRequested().slice(0, 10);
  const offers = getOnSale().slice(0, 10);
  const dairy = getProductsByCategory("cat-dairy-eggs").slice(0, 10);
  const freshFood = getProductsByCategory("cat-fresh-food").slice(0, 10);
  const beverages = getProductsByCategory("cat-beverages").slice(0, 10);
  const snacks = getProductsByCategory("cat-snacks-chocolate").slice(0, 10);
  const bakery = getProductsByCategory("cat-bakery").slice(0, 10);
  const meat = getProductsByCategory("cat-meat-poultry-seafood").slice(0, 10);
  const frozen = getProductsByCategory("cat-frozen-food").slice(0, 10);

  return (
    <div className="pb-14">
      <Header />
      <main className="pb-14">
        <PromotionalSlider />
        <PromotionalBanner />
        <CategoryScroll />
        <WhatsAppGroupBanner />
        <ProductSection title="منتجات الألبان" products={dairy} viewAllHref="/categories/dairy-eggs" isFirst />
        <ProductSection title="الأكثر مبيعًا" products={bestSellers} viewAllHref="/categories" />
        <ProductSection title="المنتجات الأكثر طلبًا" products={mostRequested} viewAllHref="/categories" />
        <ProductSection title="عروض مترو الفيصل" products={offers} viewAllHref="/categories/offers" />
        <ProductSection title="الأرز والمكرونة" products={freshFood} viewAllHref="/categories/fresh-food" />
        <ProductSection title="المشروبات والعصائر" products={beverages} viewAllHref="/categories/beverages" />
        <ProductSection title="السناكس والحلويات" products={snacks} viewAllHref="/categories/snacks-chocolate" />
        <ProductSection title="المخبوزات" products={bakery} viewAllHref="/categories/bakery" />
        <ProductSection title="اللحوم والدواجن" products={meat} viewAllHref="/categories/meat-poultry-seafood" />
        <ProductSection title="الأطعمة المجمدة" products={frozen} viewAllHref="/categories/frozen-food" />
      </main>
      <HomeCartBar />
      <Footer />
    </div>
  );
}
