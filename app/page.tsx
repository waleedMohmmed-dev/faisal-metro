import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CategoryNavigation } from "@/components/home/category-navigation";
import { PromotionalBanner } from "@/components/home/promotional-banner";
import { CategoryGrid } from "@/components/home/category-grid";
import { HomeCartBar } from "@/components/home/home-cart-bar";

export default function HomePage() {
  return (
    <div className="pb-14">
      <Header />
      <main className="pb-14">
        <CategoryNavigation />
        <PromotionalBanner />
        <CategoryGrid />
      </main>
      <HomeCartBar />
      <Footer />
    </div>
  );
}
