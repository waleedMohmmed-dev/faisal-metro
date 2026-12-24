/**
 * Metro El Faisal — Supabase catalog data layer (Phase 2C).
 *
 * SERVER-ONLY. This module imports `next/cache` and the public Supabase
 * client; never import it from a client component. Client components read
 * catalog data through `context/catalog-context.tsx` (populated by the root
 * layout) or through pure helpers in `lib/catalog-search.ts`.
 *
 * All reads go through the PUBLIC (publishable) key, so they are limited to
 * exactly what the Row Level Security policies allow: the catalog and the
 * whitelisted public store settings. No private data is reachable here.
 *
 * Caching: `unstable_cache` with a 5-minute revalidate and the "catalog"
 * tag. On Vercel these entries persist across requests and deployments,
 * so catalog reads are deduplicated at scale. When the owner dashboard
 * (Phase 3) mutates catalog data it should call `revalidateTag("catalog")`
 * to invalidate these entries on demand.
 */

import { unstable_cache } from "next/cache";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

/* ------------------------------------------------------------------ */
/* Row shapes exactly as returned by Supabase PostgREST (snake_case)  */
/* ------------------------------------------------------------------ */

export interface ProductRow {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  previous_price: number | null;
  image_url: string | null;
  brand: string | null;
  unit: string;
  is_available: boolean;
  is_best_seller: boolean;
  is_most_requested: boolean;
  is_on_sale: boolean;
  is_featured: boolean;
  sort_order: number;
}

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

/* ------------------------------------------------------------------ */
/* Mappers: Supabase row -> app domain types (camelCase)              */
/* ------------------------------------------------------------------ */

function rowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    previousPrice:
      row.previous_price == null ? undefined : Number(row.previous_price),
    // Missing/empty images are preserved as "" so the storefront renders
    // its graceful placeholder instead of breaking.
    image: row.image_url ?? "",
    categoryId: row.category_id,
    brand: row.brand ?? undefined,
    isFeatured: row.is_featured,
    isBestSeller: row.is_best_seller,
    isAvailable: row.is_available,
    isOnSale: row.is_on_sale,
    unit: row.unit,
  };
}

function rowToCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description ?? "",
    image: row.image_url ?? "",
  };
}

/* ------------------------------------------------------------------ */
/* Cached catalog getters                                             */
/* ------------------------------------------------------------------ */

const CATALOG_TAGS = ["catalog"];
const REVALIDATE_SECONDS = 300; // 5 minutes

/**
 * All catalog products, in catalog order (`sort_order`, then `id`),
 * exactly as the original `data/products.ts` array was declared.
 * Unavailable products are included on purpose: the storefront shows them
 * with the "غير متوفر" badge and a disabled add button.
 */
export const getAllProducts = unstable_cache(
  async (): Promise<Product[]> => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });
    if (error) {
      throw new Error(`Failed to load products from Supabase: ${error.message}`);
    }
    return ((data ?? []) as unknown as ProductRow[]).map(rowToProduct);
  },
  ["catalog-products"],
  { tags: CATALOG_TAGS, revalidate: REVALIDATE_SECONDS }
);

/**
 * Active categories, in catalog order. The storefront hides categories with
 * no products via `isCategoryVisible` (except "offers"), matching the
 * original behavior.
 */
export const getCategories = unstable_cache(
  async (): Promise<Category[]> => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });
    if (error) {
      throw new Error(`Failed to load categories from Supabase: ${error.message}`);
    }
    return ((data ?? []) as unknown as CategoryRow[]).map(rowToCategory);
  },
  ["catalog-categories"],
  { tags: CATALOG_TAGS, revalidate: REVALIDATE_SECONDS }
);

/**
 * The "المنتجات الأكثر طلبًا" section, now driven by the
 * `is_most_requested` flag instead of the old hardcoded mock list.
 */
export const getMostRequested = unstable_cache(
  async (): Promise<Product[]> => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_most_requested", true)
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });
    if (error) {
      throw new Error(`Failed to load most-requested products: ${error.message}`);
    }
    return ((data ?? []) as unknown as ProductRow[]).map(rowToProduct);
  },
  ["catalog-most-requested"],
  { tags: CATALOG_TAGS, revalidate: REVALIDATE_SECONDS }
);

/* ------------------------------------------------------------------ */
/* Derived lookups (no extra DB round-trip)                           */
/* ------------------------------------------------------------------ */

export const getProductBySlug = (
  slug: string
): Promise<Product | undefined> =>
  getAllProducts().then((products) => products.find((p) => p.slug === slug));

export const getCategoryBySlug = (
  slug: string
): Promise<Category | undefined> =>
  getCategories().then((categories) => categories.find((c) => c.slug === slug));

export const getCategoryById = (
  id: string
): Promise<Category | undefined> =>
  getCategories().then((categories) => categories.find((c) => c.id === id));
