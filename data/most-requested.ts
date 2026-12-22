import type { Product } from "@/types/product";
import { products } from "@/data/products";

// السعر الموضح هو سعر توضيحي (illustrative) للتظبيف ولأنه لم يتم اعتماده من صاحب المتجر
// THE PRICES SHOWN ARE ILLUSTRATIVE FOR FRONTEND DEMO PURPOSES AND HAVE NOT BEEN APPROVED BY THE STORE OWNER

/**
 * Mock dataset for the "المنتجات الأكثر طلبًا" (Most Requested) section.
 *
 * IMPORTANT: This is temporary demonstration data only. It does NOT represent
 * real sales statistics or verified customer-order analytics. The project
 * currently has no backend or real order tracking, so these selections are
 * hardcoded mock data for frontend demonstration purposes.
 *
 * Future backend compatibility: This section is designed to later receive real
 * data from a backend API based on how frequently products are requested (not
 * only completed sales). The mock selection is isolated from the product catalog
 * and uses existing product IDs/references without creating duplicate records.
 *
 * Product selection logic:
 * - Products are selected from the existing 40-product catalog.
 * - No duplicate product records are created.
 * - Product names, descriptions, prices, images, and categories are NOT modified.
 * - The selection differs from the existing "الأكثر مبيعًا" (Best Sellers) section.
 *   Best Sellers product IDs: p1, p2, p5, p7, p8, p10, p13, p15, p16, p18, p21,
 *   p23, p25, p29, p31, p33, p35, p36, p38
 *   Most Requested product IDs (below): p3, p4, p6, p9, p11, p12, p14, p17, p19,
 *   p20, p22, p24, p26, p27, p28, p30, p32, p34, p37, p39, p40
 */

// Product IDs selected for the Most Requested section (mock/demo data only).
// These IDs reference existing products in data/products.ts.
const MOST_REQUESTED_PRODUCT_IDS: string[] = [
  "p3",   // جبنة بيضاء
  "p4",   // جبنة شيدر شرائح
  "p6",   // زبدة طبيعية
  "p9",   // حليب خالي الدسم
  "p11",  // خيار طازج
  "p12",  // تفاح أحمر
  "p14",  // بطاطس
  "p17",  // كيك شوكولاتة
  "p19",  // لحم بقري مفروم
  "p20",  // بلطي مجمد
  "p22",  // عصير مانجو
  "p24",  // قهوة نيسكافيه
  "p26",  // توينكيز
  "p27",  // بسكويت شاي
  "p28",  // خضروات مجمدة مشكلة
  "p30",  // سبانخ مجمد
  "p32",  // آيس كريم فراولة فريسكا
  "p34",  // ملوخية مجمدة
  "p37",  // زيت عباد الشمس
  "p39",  // دقيق أبيض
  "p40",  // عصير برتقال جهينة
];

/**
 * Returns the mock Most Requested products by looking up existing catalog products.
 * Returns an empty array if any referenced product ID is not found (defensive).
 */
export const getMostRequested = (): Product[] => {
  return MOST_REQUESTED_PRODUCT_IDS
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => p !== undefined);
};
