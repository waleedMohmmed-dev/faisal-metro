import { notFound } from "next/navigation";
import { adminGetCategoryById } from "@/app/admin/categories/actions";
import CategoryForm from "@/app/admin/categories/category-form";
import { authorizeAdmin } from "@/lib/supabase/ssr";

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await authorizeAdmin();
  const { id } = await params;

  const category = await adminGetCategoryById(id);

  if (!category) {
    notFound();
  }

  return <CategoryForm mode="edit" initial={category} />;
}
