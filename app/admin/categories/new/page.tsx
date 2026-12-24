import CategoryForm from "@/app/admin/categories/category-form";
import { authorizeAdmin } from "@/lib/supabase/ssr";

export default async function NewCategoryPage() {
  await authorizeAdmin();
  return <CategoryForm mode="create" />;
}
