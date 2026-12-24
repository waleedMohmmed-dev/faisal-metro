"use server";

import { revalidatePath } from "next/cache";
import { authorizeAdmin, createSSRClient } from "@/lib/supabase/ssr";
import {
  ALLOWED_STATUS_TRANSITIONS,
  isValidOrderStatus,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/lib/order-status";

export interface AdminOrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  status: OrderStatus;
  product_subtotal: number;
  customer_notes: string;
  created_at: string;
  updated_at: string;
}

export interface AdminOrderItemRow {
  id: number;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_subtotal: number;
  created_at: string;
}

export interface AdminOrderDetail extends AdminOrderRow {
  items: AdminOrderItemRow[];
}

export type OrderSortKey = "newest" | "oldest" | "total_desc" | "total_asc";

export interface AdminOrdersQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: OrderSortKey;
}

export async function adminGetOrders(query: AdminOrdersQuery = {}) {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  const pageSize = Math.min(Math.max(query.pageSize ?? 20, 1), 50);
  const page = Math.max(query.page ?? 1, 1);
  const fromIdx = (page - 1) * pageSize;
  const toIdx = fromIdx + pageSize - 1;

  let req = supabase.from("orders").select("*", { count: "exact" });

  const search = query.search?.trim();
  if (search) {
    // Strip characters that could break PostgREST `.or()` filter syntax
    const safe = search.replace(/[(),]/g, " ").trim();
    if (safe) {
      req = req.or(
        `order_number.ilike.%${safe}%,customer_name.ilike.%${safe}%,customer_phone.ilike.%${safe}%`
      );
    }
  }

  if (query.status && query.status !== "all" && isValidOrderStatus(query.status)) {
    req = req.eq("status", query.status);
  }

  if (query.dateFrom) {
    req = req.gte("created_at", `${query.dateFrom}T00:00:00.000Z`);
  }

  if (query.dateTo) {
    req = req.lte("created_at", `${query.dateTo}T23:59:59.999Z`);
  }

  const sort = query.sort ?? "newest";
  if (sort === "oldest") {
    req = req.order("created_at", { ascending: true });
  } else if (sort === "total_desc") {
    req = req.order("product_subtotal", { ascending: false }).order("created_at", { ascending: false });
  } else if (sort === "total_asc") {
    req = req.order("product_subtotal", { ascending: true }).order("created_at", { ascending: false });
  } else {
    req = req.order("created_at", { ascending: false });
  }

  const { data, count, error } = await req.range(fromIdx, toIdx);

  if (error) {
    throw new Error(`تعذر تحميل الطلبات: ${error.message}`);
  }

  return {
    orders: (data ?? []) as AdminOrderRow[],
    totalCount: count ?? 0,
    page,
    pageSize,
  };
}

export async function adminGetOrderById(
  id: string
): Promise<AdminOrderDetail | null> {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  const [orderRes, itemsRes] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).single(),
    supabase
      .from("order_items")
      .select("*")
      .eq("order_id", id)
      .order("id", { ascending: true }),
  ]);

  if (orderRes.error || !orderRes.data) {
    return null;
  }

  if (itemsRes.error) {
    throw new Error(`تعذر تحميل تفاصيل عناصر الطلب: ${itemsRes.error.message}`);
  }

  return {
    ...(orderRes.data as AdminOrderRow),
    items: (itemsRes.data ?? []) as AdminOrderItemRow[],
  };
}

export async function updateOrderStatus(
  orderId: string,
  nextStatusRaw: string,
  expectedCurrentStatus?: string
): Promise<{
  success: boolean;
  error?: string;
  status?: OrderStatus;
  updatedAt?: string;
}> {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  if (!isValidOrderStatus(nextStatusRaw)) {
    return { success: false, error: "حالة الطلب المطلوبة غير صالحة." };
  }
  const nextStatus: OrderStatus = nextStatusRaw;

  const { data: currentOrder, error: fetchError } = await supabase
    .from("orders")
    .select("id, status")
    .eq("id", orderId)
    .single();

  if (fetchError || !currentOrder) {
    return { success: false, error: "الطلب غير موجود." };
  }

  const currentStatus = currentOrder.status as OrderStatus;

  if (expectedCurrentStatus && currentStatus !== expectedCurrentStatus) {
    return {
      success: false,
      error: "تم تعديل حالة هذا الطلب بالفعل من جلسة أخرى. يُرجى تحديث الصفحة.",
    };
  }

  if (currentStatus === nextStatus) {
    return { success: false, error: "الطلب موجود بالفعل في هذه الحالة." };
  }

  const allowed = ALLOWED_STATUS_TRANSITIONS[currentStatus] ?? [];
  if (!allowed.includes(nextStatus)) {
    return {
      success: false,
      error: `لا يمكن تغيير حالة الطلب من «${ORDER_STATUS_LABELS[currentStatus]}» إلى «${ORDER_STATUS_LABELS[nextStatus]}».`,
    };
  }

  const nowIso = new Date().toISOString();
  const { data: updatedRows, error: updateError } = await supabase
    .from("orders")
    .update({
      status: nextStatus,
      updated_at: nowIso,
    })
    .eq("id", orderId)
    .eq("status", currentStatus)
    .select("id, status, updated_at");

  if (updateError) {
    return {
      success: false,
      error: `فشل تحديث حالة الطلب: ${updateError.message}`,
    };
  }

  if (!updatedRows || updatedRows.length === 0) {
    return {
      success: false,
      error: "تعارض في التحديث المتزامن. يُرجى تحديث الصفحة والمحاولة مرة أخرى.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);

  return {
    success: true,
    status: nextStatus,
    updatedAt: updatedRows[0].updated_at,
  };
}
