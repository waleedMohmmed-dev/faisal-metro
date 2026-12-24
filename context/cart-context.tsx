"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, CartProduct, Product } from "@/types/product";
import { useCatalog } from "@/context/catalog-context";

interface CartContextValue {
  items: CartItem[];
  cartProducts: CartProduct[];
  itemCount: number;
  subtotal: number;
  total: number;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  increaseQuantity: (productId: string) => void;
  decreaseQuantity: (productId: string) => void;
  clearCart: () => void;
  getQuantity: (productId: string) => number;
  isHydrated: boolean;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const STORAGE_KEY = "metro-el-faisal-cart";

function parseCartItems(
  stored: string | null,
  validProductIds: Set<string>
): CartItem[] {
  if (!stored) return [];

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed)) {
    throw new TypeError("Stored cart must be an array.");
  }

  const validItems = parsed.filter(
    (item): item is CartItem =>
      typeof item === "object" &&
      item !== null &&
      "productId" in item &&
      typeof item.productId === "string" &&
      validProductIds.has(item.productId) &&
      "quantity" in item &&
      typeof item.quantity === "number" &&
      Number.isSafeInteger(item.quantity) &&
      item.quantity > 0
  );

  if (validItems.length !== parsed.length) {
    console.warn("Invalid cart entries were discarded while restoring the cart.");
  }

  return validItems;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useCatalog();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  // localStorage is restored exactly once, when the catalog first arrives.
  // Later catalog updates must not re-read storage and clobber the cart.
  const didRestore = useRef(false);

  const validProductIds = useMemo(
    () => new Set(products.map((product) => product.id)),
    [products]
  );
  const productById = useMemo(
    () => new Map(products.map((product) => [product.id, product] as const)),
    [products]
  );

  useEffect(() => {
    if (didRestore.current) return;
    didRestore.current = true;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      // Cart storage is browser-only and must be restored after server rendering.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems(parseCartItems(stored, validProductIds));
    } catch (error) {
      console.error("Could not restore the saved cart.", error);
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (removeError) {
        console.error("Could not clear the invalid saved cart.", removeError);
      }
    }
    setIsHydrated(true);
  }, [validProductIds]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Could not save the cart to browser storage.", error);
    }
  }, [items, isHydrated]);

  const addToCart = (product: Product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { productId: product.id, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const increaseQuantity = (productId: string) => {
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
      )
    );
  };

  const decreaseQuantity = (productId: string) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const clearCart = () => setItems([]);

  const getQuantity = (productId: string) => {
    const item = items.find((i) => i.productId === productId);
    return item ? item.quantity : 0;
  };

  const cartProducts = useMemo(() => {
    return items
      .map((item) => {
        const product = productById.get(item.productId);
        if (!product) return null;
        return { ...product, quantity: item.quantity };
      })
      .filter((p): p is CartProduct => p !== null);
  }, [items, productById]);

  const subtotal = useMemo(
    () =>
      cartProducts.reduce((sum, p) => sum + p.price * p.quantity, 0),
    [cartProducts]
  );

  const itemCount = useMemo(
    () => cartProducts.reduce((sum, item) => sum + item.quantity, 0),
    [cartProducts]
  );

  const value: CartContextValue = {
    items,
    cartProducts,
    itemCount,
    subtotal,
    total: subtotal,
    addToCart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    getQuantity,
    isHydrated,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
