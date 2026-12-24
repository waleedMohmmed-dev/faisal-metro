import { adminGetCategories } from "@/app/admin/products/actions";
import ProductForm from "@/app/admin/products/product-form";
import { authorizeAdmin } from "@/lib/supabase/ssr";

export default async function NewProductPage() {
  await authorizeAdmin();
  const categories = await adminGetCategories();
  return <ProductForm categories={categories} mode="create" />;
}
