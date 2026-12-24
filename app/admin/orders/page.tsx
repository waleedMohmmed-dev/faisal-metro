import { authorizeAdmin } from "@/lib/supabase/ssr";
import { adminGetOrders, type OrderSortKey } from "./actions";
import { OrdersList } from "./orders-list";

interface OrdersPageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
    status?: string;
    from?: string;
    to?: string;
    sort?: string;
  }>;
}

const VALID_SORTS: OrderSortKey[] = ["newest", "oldest", "total_desc", "total_asc"];

export default async function AdminOrdersPage({ searchParams }: OrdersPageProps) {
  await authorizeAdmin();
  const sp = await searchParams;

  const page = Math.max(1, Number(sp.page ?? "1") || 1);
  const search = sp.search ?? "";
  const status = sp.status ?? "all";
  const dateFrom = sp.from ?? "";
  const dateTo = sp.to ?? "";
  const sort: OrderSortKey = VALID_SORTS.includes(sp.sort as OrderSortKey)
    ? (sp.sort as OrderSortKey)
    : "newest";

  const result = await adminGetOrders({
    page,
    pageSize: 20,
    search,
    status,
    dateFrom,
    dateTo,
    sort,
  });

  return (
    <OrdersList
      orders={result.orders}
      totalCount={result.totalCount}
      page={result.page}
      pageSize={result.pageSize}
      initialSearch={search}
      initialStatus={status}
      initialDateFrom={dateFrom}
      initialDateTo={dateTo}
      initialSort={sort}
    />
  );
}
