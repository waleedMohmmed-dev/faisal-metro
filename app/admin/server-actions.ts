import { authorizeAdmin, createSSRClient } from "@/lib/supabase/ssr";

export interface DashboardOrderStats {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalOrderValue: number;
}

export async function getOrderStats(): Promise<DashboardOrderStats> {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  const { data, error } = await supabase
    .from("orders")
    .select("status, product_subtotal");

  if (error) {
    throw new Error(`Failed to load order stats: ${error.message}`);
  }

  const rows = data ?? [];
  let pendingOrders = 0;
  let confirmedOrders = 0;
  let completedOrders = 0;
  let cancelledOrders = 0;
  let totalOrderValue = 0;

  for (const row of rows) {
    if (row.status === "pending_confirmation") pendingOrders++;
    else if (row.status === "confirmed") confirmedOrders++;
    else if (row.status === "delivered") completedOrders++;
    else if (row.status === "cancelled") cancelledOrders++;

    if (row.status !== "cancelled") {
      totalOrderValue += Number(row.product_subtotal ?? 0);
    }
  }

  return {
    totalOrders: rows.length,
    pendingOrders,
    confirmedOrders,
    completedOrders,
    cancelledOrders,
    totalOrderValue,
  };
}
