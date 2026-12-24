"use server";

import { createSSRClient, authorizeAdmin } from "@/lib/supabase/ssr";

export interface AdminCategoryWithCount {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  product_count: number;
}

export async function adminGetAllCategories(): Promise<AdminCategoryWithCount[]> {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  const [categoriesRes, productsRes] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true }),
    supabase.from("products").select("category_id"),
  ]);

  if (categoriesRes.error) {
    throw new Error(`Failed to load categories: ${categoriesRes.error.message}`);
  }

  const counts = new Map<string, number>();
  for (const row of productsRes.data ?? []) {
    counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
  }

  return (categoriesRes.data ?? []).map((cat) => ({
    ...cat,
    product_count: counts.get(cat.id) ?? 0,
  }));
}

export async function adminGetCategoryById(
  id: string
): Promise<AdminCategoryWithCount | null> {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  const [catRes, countRes] = await Promise.all([
    supabase.from("categories").select("*").eq("id", id).single(),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id),
  ]);

  if (catRes.error || !catRes.data) {
    return null;
  }

  return {
    ...catRes.data,
    product_count: countRes.count ?? 0,
  };
}
