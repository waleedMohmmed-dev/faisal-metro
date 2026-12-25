import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";

const NAME_MIN = 2;
const NAME_MAX = 80;
const PHONE_PATTERN = /^0?1[0125][0-9]{8}$/;
const MAX_ITEMS = 100;
const MAX_QUANTITY = 99;
const MAX_NOTES_LENGTH = 1000;

interface OrderItemInput {
  productId: string;
  quantity: number;
  expectedPrice?: number;
}

function badRequest(message: string) {
  return NextResponse.json(
    { success: false, error: "INVALID_REQUEST", message },
    { status: 400 }
  );
}

function serverError() {
  return NextResponse.json(
    { error: "حدث خطأ غير متوقع أثناء معالجة الطلب" },
    { status: 500 }
  );
}

export async function POST(req: Request) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return badRequest("طلب غير صالح");
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return badRequest("البيانات غير مكتملة");
    }

    const { customerName, customerPhone, customerNotes, items } =
      body as Record<string, unknown>;

    if (
      typeof customerName !== "string" ||
      typeof customerPhone !== "string" ||
      !Array.isArray(items)
    ) {
      return badRequest("البيانات غير مكتملة");
    }

    const name = customerName.trim();
    if (name.length < NAME_MIN || name.length > NAME_MAX) {
      return badRequest("الاسم يجب أن يكون بين حرفين و80 حرفاً");
    }

    const phone = customerPhone.trim();
    if (!PHONE_PATTERN.test(phone)) {
      return badRequest(
        "رقم الهاتف يجب أن يكون رقم موبايل مصري صحيح (مثال: 01012345678)"
      );
    }

    let notes = "";
    if (customerNotes !== undefined && customerNotes !== null) {
      if (typeof customerNotes !== "string") {
        return badRequest("ملاحظات الطلب غير صالحة");
      }
      notes = customerNotes.trim();
      if (notes.length > MAX_NOTES_LENGTH) {
        return badRequest(
          `ملاحظات الطلب طويلة جداً (الحد الأقصى ${MAX_NOTES_LENGTH} حرف)`
        );
      }
    }

    if (items.length === 0) {
      return badRequest("سلة التسوق فارغة");
    }
    if (items.length > MAX_ITEMS) {
      return badRequest("عدد المنتجات في السلة كبير جداً");
    }

    const normalizedItems: OrderItemInput[] = [];
    const seenProductIds = new Set<string>();

    for (const rawItem of items) {
      if (!rawItem || typeof rawItem !== "object" || Array.isArray(rawItem)) {
        return badRequest("بيانات المنتجات في السلة غير صالحة");
      }

      const item = rawItem as Record<string, unknown>;
      const productId =
        typeof item.productId === "string" ? item.productId.trim() : "";
      const quantity = item.quantity;

      if (
        !productId ||
        typeof quantity !== "number" ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > MAX_QUANTITY ||
        seenProductIds.has(productId)
      ) {
        return badRequest("بيانات المنتجات في السلة غير صالحة");
      }
      seenProductIds.add(productId);

      const normalized: OrderItemInput = { productId, quantity };

      if (item.expectedPrice !== undefined && item.expectedPrice !== null) {
        if (
          typeof item.expectedPrice !== "number" ||
          !Number.isFinite(item.expectedPrice) ||
          item.expectedPrice < 0
        ) {
          return badRequest("بيانات المنتجات في السلة غير صالحة");
        }
        normalized.expectedPrice = item.expectedPrice;
      }

      normalizedItems.push(normalized);
    }

    const admin = getSupabaseAdmin();
    const { data, error } = await admin.rpc("create_order_with_items", {
      p_customer_name: name,
      p_customer_phone: phone,
      p_customer_notes: notes,
      p_items: normalizedItems,
    });

    if (error) {
      console.error("Order creation RPC error:", error.message);
      return serverError();
    }

    if (!data || typeof data !== "object") {
      console.error("Order creation RPC returned an unexpected response.");
      return serverError();
    }

    const result = data as { success?: boolean; [key: string]: unknown };

    if (result.success !== true) {
      return NextResponse.json(result, { status: 422 });
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error(
      "Order creation API error:",
      err instanceof Error ? err.message : "unknown error"
    );
    return serverError();
  }
}
