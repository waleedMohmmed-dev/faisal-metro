import type { Metadata } from "next";
import { Suspense } from "react";
import { getProductBySlug, products } from "@/data/products";
import { ProductDetailsClient } from "./client";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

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

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={null}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}

async function ProductPageContent({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return <ProductDetailsClient slug={slug} notFound />;
  }

  return <ProductDetailsClient slug={slug} />;
}
