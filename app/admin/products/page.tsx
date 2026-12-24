import { ProductsList, type AdminProductRow } from "@/app/admin/products/products-list";
import { adminGetAllProducts } from "./actions";
import { authorizeAdmin } from "@/lib/supabase/ssr";

export default async function ProductsPage() {
  await authorizeAdmin();
  const products = await adminGetAllProducts();
  return <ProductsList initialProducts={products as AdminProductRow[]} />;
}
