import type { Metadata } from "next";
import { Suspense } from "react";
import { getCategoryBySlug, categories } from "@/data/categories";
import { CategoryPageClient } from "./client";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  return category
    ? { title: category.name, description: category.description }
    : { title: "الفئة غير موجودة" };
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <Suspense fallback={null}>
      <CategoryPageContent params={params} />
    </Suspense>
  );
}

async function CategoryPageContent({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    return <CategoryPageClient slug={slug} notFound />;
  }

  return <CategoryPageClient slug={slug} />;
}
