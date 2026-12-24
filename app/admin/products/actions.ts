"use server";

import { createSSRClient, authorizeAdmin } from "@/lib/supabase/ssr";

export async function adminGetAllProducts() {
  await authorizeAdmin();
  const supabase = await createSSRClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, categories(name)")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Failed to load products: ${error.message}`);
  }
  return data ?? [];
}

export async function adminGetProductById(id: string) {
  await authorizeAdmin();
  const supabase = await createSSRClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return null;
  }
  return data;
}

export async function adminGetCategories() {
  await authorizeAdmin();
  const supabase = await createSSRClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to load categories: ${error.message}`);
  }
  return data ?? [];
}
