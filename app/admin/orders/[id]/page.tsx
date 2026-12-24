import { notFound } from "next/navigation";
import { authorizeAdmin } from "@/lib/supabase/ssr";
import { adminGetOrderById } from "../actions";
import { OrderDetailView } from "./order-detail-view";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await authorizeAdmin();
  const { id } = await params;

  const order = await adminGetOrderById(id);
  if (!order) {
    notFound();
  }

  return <OrderDetailView order={order} />;
}
