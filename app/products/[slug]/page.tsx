import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cacheLife } from "next/cache";
import { Suspense } from "react";
import { getProductBySlug, getCategoryById, getAllProducts } from "@/lib/catalog";
import { ProductDetailsClient } from "./client";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={null}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "المنتج غير موجود" };
  }

  return {
    title: product.name,
    description: product.description,
    ...(product.image
      ? {
          openGraph: {
            title: product.name,
            description: product.description,
            images: [product.image],
          },
        }
      : {}),
  };
}

async function ProductPageContent({ params }: ProductPageProps) {
  "use cache";
  cacheLife("minutes");
  const { slug } = await params;
  const [product, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getAllProducts(),
  ]);

  if (!product) {
    notFound();
  }

  const category = product.categoryId
    ? await getCategoryById(product.categoryId)
    : undefined;

  const relatedProducts = allProducts
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 8);

  return (
    <ProductDetailsClient
      slug={slug}
      product={product}
      category={category}
      relatedProducts={relatedProducts}
    />
  );
}
