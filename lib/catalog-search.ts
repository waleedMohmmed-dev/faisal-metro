import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

/** The "offers" category view lists on-sale products. */
export function getOnSaleList(products: Product[]): Product[] {
  return products.filter((p) => p.isOnSale);
}

/** Best-sellers section. */
export function getBestSellersList(products: Product[]): Product[] {
  return products.filter((p) => p.isBestSeller);
}

/**
 * Metro El Faisal — pure, client-safe catalog helpers (Phase 2C).
 *
 * This module has NO server-only imports (no next/cache, no Supabase client),
 * so it can be shared by both the server data layer (`lib/catalog.ts`) and
 * client components (e.g. the live search filter).
 */

/**
 * Search across product name, brand, description and slug.
 * Same semantics as the original `data/products.ts` `searchProducts`.
 */
export function searchProducts(
  products: Product[],
  query: string
): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.slug.replace(/[-_]/g, " ").toLowerCase().includes(q)
  );
}

export function getProductsByCategory(
  products: Product[],
  categoryId: string
): Product[] {
  return products.filter((p) => p.categoryId === categoryId);
}

/** Maps a category id to how many products currently belong to it. */
export function countByCategory(products: Product[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const p of products) {
    counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
  }
  return counts;
}

/**
 * A category is visible in the storefront strip/listing when it is the
 * "offers" category (always shown, matching the original behavior) or it
 * has at least one product.
 */
export function isCategoryVisible(
  category: Category,
  counts: Map<string, number>
): boolean {
  return category.slug === "offers" || (counts.get(category.id) ?? 0) > 0;
}
