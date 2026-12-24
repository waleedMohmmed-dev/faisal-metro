import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cacheLife } from "next/cache";
import { Suspense } from "react";
import { getCategoryBySlug, getAllProducts } from "@/lib/catalog";
import { getOnSaleList } from "@/lib/catalog-search";
import { CategoryPageClient } from "./client";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <Suspense fallback={null}>
      <CategoryPageContent params={params} />
    </Suspense>
  );
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  return category
    ? { title: category.name, description: category.description }
    : { title: "الفئة غير موجودة" };
}

async function CategoryPageContent({ params }: CategoryPageProps) {
  "use cache";
  cacheLife("minutes");
  const { slug } = await params;
  const [category, products] = await Promise.all([
    getCategoryBySlug(slug),
    getAllProducts(),
  ]);

  if (!category) {
    notFound();
  }

  const categoryProducts =
    category.slug === "offers"
      ? getOnSaleList(products)
      : products.filter((p) => p.categoryId === category.id);

  return <CategoryPageClient slug={slug} category={category} products={categoryProducts} />;
}
