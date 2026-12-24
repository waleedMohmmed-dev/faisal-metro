"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

/**
 * Metro El Faisal — client-side catalog context (Phase 2C).
 *
 * The root layout (server component) fetches the catalog from Supabase and
 * injects it here as plain serializable props. Client components (cart,
 * live search, category strip, footer) read it from this context instead
 * of the old static `data/*.ts` files.
 *
 * The provider receives the arrays as props — never call Supabase directly
 * from client components.
 */

export interface CatalogContextValue {
  products: Product[];
  categories: Category[];
}

const CatalogContext = createContext<CatalogContextValue | undefined>(
  undefined
);

export function CatalogProvider({
  products,
  categories,
  children,
}: {
  products: Product[];
  categories: Category[];
  children: ReactNode;
}) {
  return (
    <CatalogContext.Provider value={{ products, categories }}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error("useCatalog must be used within a CatalogProvider");
  }
  return ctx;
}
