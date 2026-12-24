import { CategoriesList } from "./categories-list";
import { adminGetAllCategories } from "./actions";
import { authorizeAdmin } from "@/lib/supabase/ssr";

export default async function AdminCategoriesPage() {
  await authorizeAdmin();
  const categories = await adminGetAllCategories();
  return <CategoriesList initialCategories={categories} />;
}
