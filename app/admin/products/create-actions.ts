"use server";

import { createSSRClient, authorizeAdmin } from "@/lib/supabase/ssr";
import { updateTag, refresh } from "next/cache";

export async function createProduct(formData: FormData) {
  await authorizeAdmin();
  const supabase = await createSSRClient();
  
  const name = formData.get("name") as string;
  const category_id = formData.get("category_id") as string;
  const price = Number(formData.get("price"));
  const description = formData.get("description") as string ?? "";
  const brand = formData.get("brand") as string ?? null;
  const unit = formData.get("unit") as string ?? "";
  const image_url = formData.get("image_url") as string ?? "";
  const is_available = formData.get("is_available") === "on";
  const is_best_seller = formData.get("is_best_seller") === "on";
  const is_most_requested = formData.get("is_most_requested") === "on";
  const is_on_sale = formData.get("is_on_sale") === "on";
  const is_featured = formData.get("is_featured") === "on";
  const previous_price = formData.get("previous_price") ? Number(formData.get("previous_price")) : null;
  const sort_order = Number(formData.get("sort_order")) || 0;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  if (!name || !category_id || price <= 0) {
    return { success: false, error: "الرجاء ملء جميع الحقول المطلوبة." };
  }

  const { error } = await supabase.from("products").insert({
    id: crypto.randomUUID(),
    name,
    slug,
    category_id,
    price,
    description,
    brand,
    unit,
    image_url,
    is_available,
    is_best_seller,
    is_most_requested,
    is_on_sale,
    is_featured,
    previous_price,
    sort_order
  });

  if (error) {
    return { success: false, error: `فشل إنشاء المنتج: ${error.message}` };
  }

  updateTag("catalog");
  refresh();
  return { success: true };
}

export async function updateProduct(id: string, formData: FormData) {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  const name = formData.get("name") as string;
  const category_id = formData.get("category_id") as string;
  const price = Number(formData.get("price"));
  const description = formData.get("description") as string ?? "";
  const brand = formData.get("brand") as string ?? null;
  const unit = formData.get("unit") as string ?? "";
  const image_url = formData.get("image_url") as string ?? "";
  const is_available = formData.get("is_available") === "on";
  const is_best_seller = formData.get("is_best_seller") === "on";
  const is_most_requested = formData.get("is_most_requested") === "on";
  const is_on_sale = formData.get("is_on_sale") === "on";
  const is_featured = formData.get("is_featured") === "on";
  const previous_price = formData.get("previous_price") ? Number(formData.get("previous_price")) : null;
  const sort_order = Number(formData.get("sort_order")) || 0;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  if (!name || !category_id || price <= 0) {
    return { success: false, error: "الرجاء ملء جميع الحقول المطلوبة." };
  }

  const { error } = await supabase
    .from("products")
    .update({
      name,
      slug,
      category_id,
      price,
      description,
      brand,
      unit,
      image_url,
      is_available,
      is_best_seller,
      is_most_requested,
      is_on_sale,
      is_featured,
      previous_price,
      sort_order,
      updated_at: new Date().toISOString()
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: `فشل تحديث المنتج: ${error.message}` };
  }

  updateTag("catalog");
  refresh();
  return { success: true };
}

export async function deleteProduct(id: string) {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    return { success: false, error: `فشل حذف المنتج: ${error.message}` };
  }

  updateTag("catalog");
  refresh();
  return { success: true };
}

export async function uploadProductImage(formData: FormData): Promise<{ url: string | null; error: string | null }> {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { url: null, error: "الرجاء اختيار صورة." };
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type)) {
    return { url: null, error: "نوع ملف غير مدعوم. يرجى استخدام JPEG، PNG، WebP، أو GIF." };
  }

  if (file.size > 5 * 1024 * 1024) {
    return { url: null, error: "حجم الصورة يتجاوز 5MB." };
  }

  const ext = file.name.split(".").pop() ?? "png";
  const fileName = `${crypto.randomUUID()}.${ext}`;
  const filePath = `products/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return { url: null, error: `فشل رفع الصورة: ${uploadError.message}` };
  }

  const { data } = supabase.storage
    .from("product-images")
    .getPublicUrl(filePath);

  return { url: data.publicUrl, error: null };
}
