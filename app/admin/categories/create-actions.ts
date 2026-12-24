"use server";

import { createSSRClient, authorizeAdmin } from "@/lib/supabase/ssr";
import { updateTag, refresh } from "next/cache";

const STORAGE_BUCKET = "product-images";
const CATEGORY_FOLDER = "categories/";

function extractStoragePath(imageUrl: string): string | null {
  if (!imageUrl) return null;
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const idx = imageUrl.indexOf(marker);
  if (idx === -1) return null;
  const path = imageUrl.slice(idx + marker.length);
  return path.startsWith(CATEGORY_FOLDER) ? path : null;
}

async function tryCleanupOldCategoryImage(
  supabase: Awaited<ReturnType<typeof createSSRClient>>,
  oldUrl: string,
  excludeCategoryId: string
) {
  const storagePath = extractStoragePath(oldUrl);
  if (!storagePath) return;

  // Never delete an image still referenced by another category or product.
  const [otherCats, otherProducts] = await Promise.all([
    supabase
      .from("categories")
      .select("id", { count: "exact", head: true })
      .eq("image_url", oldUrl)
      .neq("id", excludeCategoryId),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("image_url", oldUrl),
  ]);

  if ((otherCats.count ?? 0) > 0 || (otherProducts.count ?? 0) > 0) {
    return;
  }

  await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
}

function buildCategorySlug(name: string): string {
  const ascii = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const suffix = crypto.randomUUID().slice(0, 6);
  return ascii ? `${ascii}-${suffix}` : `cat-${suffix}`;
}

export async function createCategory(formData: FormData) {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  const name = ((formData.get("name") as string) ?? "").trim();
  const description = ((formData.get("description") as string) ?? "").trim();
  const image_url = ((formData.get("image_url") as string) ?? "").trim();
  const sortOrderRaw = formData.get("sort_order") as string;
  const sort_order = sortOrderRaw !== null && sortOrderRaw !== "" ? Number(sortOrderRaw) : 0;
  const is_active = formData.get("is_active") === "on";

  if (!name) {
    return { success: false, error: "اسم الفئة مطلوب." };
  }

  if (Number.isNaN(sort_order) || !Number.isInteger(sort_order) || sort_order < 0) {
    return { success: false, error: "ترتيب العرض يجب أن يكون رقماً صحيحاً غير سالب." };
  }

  // Prevent duplicate category names
  const { data: existing } = await supabase
    .from("categories")
    .select("id")
    .ilike("name", name)
    .limit(1);

  if (existing && existing.length > 0) {
    return { success: false, error: "يوجد فئة أخرى بنفس الاسم بالفعل." };
  }

  const id = `cat-${crypto.randomUUID().slice(0, 8)}`;
  const slug = buildCategorySlug(name);

  const { error } = await supabase.from("categories").insert({
    id,
    name,
    slug,
    description,
    image_url,
    sort_order,
    is_active,
  });

  if (error) {
    return { success: false, error: `فشل إنشاء الفئة: ${error.message}` };
  }

  updateTag("catalog");
  refresh();
  return { success: true, id };
}

export async function updateCategory(id: string, formData: FormData) {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  const name = ((formData.get("name") as string) ?? "").trim();
  const description = ((formData.get("description") as string) ?? "").trim();
  const image_url = ((formData.get("image_url") as string) ?? "").trim();
  const sortOrderRaw = formData.get("sort_order") as string;
  const sort_order = sortOrderRaw !== null && sortOrderRaw !== "" ? Number(sortOrderRaw) : 0;
  const is_active = formData.get("is_active") === "on";

  if (!name) {
    return { success: false, error: "اسم الفئة مطلوب." };
  }

  if (Number.isNaN(sort_order) || !Number.isInteger(sort_order) || sort_order < 0) {
    return { success: false, error: "ترتيب العرض يجب أن يكون رقماً صحيحاً غير سالب." };
  }

  // Fetch current category to preserve image reference check & verify existence
  const { data: current, error: fetchErr } = await supabase
    .from("categories")
    .select("id, image_url")
    .eq("id", id)
    .single();

  if (fetchErr || !current) {
    return { success: false, error: "الفئة غير موجودة." };
  }

  // Prevent duplicate category names (excluding self)
  const { data: duplicate } = await supabase
    .from("categories")
    .select("id")
    .ilike("name", name)
    .neq("id", id)
    .limit(1);

  if (duplicate && duplicate.length > 0) {
    return { success: false, error: "يوجد فئة أخرى بنفس الاسم بالفعل." };
  }

  const { error } = await supabase
    .from("categories")
    .update({
      name,
      description,
      image_url,
      sort_order,
      is_active,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: `فشل تحديث الفئة: ${error.message}` };
  }

  // Only clean up old uploaded category image after DB update succeeds
  if (current.image_url && current.image_url !== image_url) {
    await tryCleanupOldCategoryImage(supabase, current.image_url, id);
  }

  updateTag("catalog");
  refresh();
  return { success: true };
}

export async function deleteCategory(id: string) {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  if (id === "cat-offers") {
    return {
      success: false,
      error: "لا يمكن حذف فئة العروض الرئيسية من النظام.",
    };
  }

  const [catRes, countRes] = await Promise.all([
    supabase.from("categories").select("id, image_url").eq("id", id).single(),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id),
  ]);

  if (catRes.error || !catRes.data) {
    return { success: false, error: "الفئة غير موجودة." };
  }

  const productCount = countRes.count ?? 0;
  if (productCount > 0) {
    return {
      success: false,
      error: `لا يمكن حذف هذه الفئة لأنها مرتبطة بـ ${productCount} منتج. يُرجى نقل المنتجات إلى فئة أخرى أولاً أو تعطيل الفئة.`,
      productCount,
    };
  }

  const { error } = await supabase.from("categories").delete().eq("id", id);

  if (error) {
    return { success: false, error: `فشل حذف الفئة: ${error.message}` };
  }

  if (catRes.data.image_url) {
    await tryCleanupOldCategoryImage(supabase, catRes.data.image_url, id);
  }

  updateTag("catalog");
  refresh();
  return { success: true };
}

export async function reassignAndDeleteCategory(
  id: string,
  targetCategoryId: string
) {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  if (id === "cat-offers") {
    return { success: false, error: "لا يمكن حذف فئة العروض الرئيسية من النظام." };
  }

  if (!targetCategoryId || targetCategoryId === id) {
    return { success: false, error: "يُرجى اختيار فئة بديلة صالحة." };
  }

  const [sourceRes, targetRes] = await Promise.all([
    supabase.from("categories").select("id, image_url").eq("id", id).single(),
    supabase.from("categories").select("id").eq("id", targetCategoryId).single(),
  ]);

  if (sourceRes.error || !sourceRes.data) {
    return { success: false, error: "الفئة المراد حذفها غير موجودة." };
  }
  if (targetRes.error || !targetRes.data) {
    return { success: false, error: "الفئة البديلة غير موجودة." };
  }

  const { error: reassignError } = await supabase
    .from("products")
    .update({
      category_id: targetCategoryId,
      updated_at: new Date().toISOString(),
    })
    .eq("category_id", id);

  if (reassignError) {
    return {
      success: false,
      error: `فشل نقل المنتجات: ${reassignError.message}`,
    };
  }

  const { error: deleteError } = await supabase
    .from("categories")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return { success: false, error: `فشل حذف الفئة: ${deleteError.message}` };
  }

  if (sourceRes.data.image_url) {
    await tryCleanupOldCategoryImage(supabase, sourceRes.data.image_url, id);
  }

  updateTag("catalog");
  refresh();
  return { success: true };
}

export async function uploadCategoryImage(
  formData: FormData
): Promise<{ url: string | null; error: string | null }> {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { url: null, error: "الرجاء اختيار صورة." };
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type)) {
    return {
      url: null,
      error: "نوع ملف غير مدعوم. يرجى استخدام JPEG، PNG، WebP، أو GIF.",
    };
  }

  if (file.size > 5 * 1024 * 1024) {
    return { url: null, error: "حجم الصورة يتجاوز 5MB." };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
  const safeExt = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext) ? ext : "png";
  const filePath = `${CATEGORY_FOLDER}${crypto.randomUUID()}.${safeExt}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return { url: null, error: `فشل رفع الصورة: ${uploadError.message}` };
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
  return { url: data.publicUrl, error: null };
}
