import { notFound } from "next/navigation";
import { adminGetCategories, adminGetProductById } from "@/app/admin/products/actions";
import ProductForm from "@/app/admin/products/product-form";
import { authorizeAdmin } from "@/lib/supabase/ssr";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await authorizeAdmin();
  const { id } = await params;
  
  const [product, categories] = await Promise.all([
    adminGetProductById(id),
    adminGetCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return <ProductForm categories={categories} mode="edit" initial={product} />;
}
