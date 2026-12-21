import type { Category } from "./category";

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  previousPrice?: number;
  image: string;
  categoryId: string;
  brand?: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isAvailable: boolean;
  isOnSale: boolean;
  unit: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CartProduct extends Product {
  quantity: number;
}

export type { Category };
