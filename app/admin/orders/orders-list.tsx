"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Eye,
  MessageCircle,
  ShoppingBag,
  Calendar,
  Filter,
  RotateCcw,
} from "lucide-react";
import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { formatPrice } from "@/lib/format-price";
import {
  buildCustomerWhatsAppUrl,
  ORDER_STATUS_FLOW,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
} from "@/lib/order-status";
import type { AdminOrderRow, OrderSortKey } from "./actions";

interface OrdersListProps {
  orders: AdminOrderRow[];
  totalCount: number;
  page: number;
  pageSize: number;
  initialSearch: string;
  initialStatus: string;
  initialDateFrom: string;
  initialDateTo: string;
  initialSort: OrderSortKey;
}

export function OrdersList({
  orders,
  totalCount,
  page,
  pageSize,
  initialSearch,
  initialStatus,
  initialDateFrom,
  initialDateTo,
  initialSort,
}: OrdersListProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(initialSearch);
  const [status, setStatus] = useState(initialStatus);
  const [dateFrom, setDateFrom] = useState(initialDateFrom);
  const [dateTo, setDateTo] = useState(initialDateTo);
  const [sort, setSort] = useState<OrderSortKey>(initialSort);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const pushFilters = (overrides?: {
    page?: number;
    search?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    sort?: OrderSortKey;
  }) => {
    const nextSearch = overrides?.search ?? search;
    const nextStatus = overrides?.status ?? status;
    const nextFrom = overrides?.dateFrom ?? dateFrom;
    const nextTo = overrides?.dateTo ?? dateTo;
    const nextSort = overrides?.sort ?? sort;
    const nextPage = overrides?.page ?? 1;

    const params = new URLSearchParams();
    if (nextSearch.trim()) params.set("search", nextSearch.trim());
    if (nextStatus && nextStatus !== "all") params.set("status", nextStatus);
    if (nextFrom) params.set("from", nextFrom);
    if (nextTo) params.set("to", nextTo);
    if (nextSort && nextSort !== "newest") params.set("sort", nextSort);
    if (nextPage > 1) params.set("page", String(nextPage));

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/admin/orders?${qs}` : "/admin/orders");
    });
  };

  const resetFilters = () => {
    setSearch("");
    setStatus("all");
    setDateFrom("");
    setDateTo("");
    setSort("newest");
    startTransition(() => {
      router.push("/admin/orders");
    });
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    status !== "all" ||
    Boolean(dateFrom) ||
    Boolean(dateTo) ||
    sort !== "newest";

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-gray-200">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-[#03327D] tracking-tight">
            إدارة الطلبات
          </h2>
          <p className="text-sm text-gray-600">
            متابعة طلبات العملاء وتحديث حالاتها والتواصل المباشر عبر واتساب.
          </p>
        </div>
        <div className="text-sm font-bold text-[#03327D] bg-blue-50 border border-blue-100 px-4 py-2 rounded-xl self-start sm:self-auto">
          إجمالي النتائج: {totalCount}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-4 space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            pushFilters({ page: 1 });
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute inset-y-0 right-3 my-auto text-gray-400 w-5 h-5 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث برقم الطلب (MEF-...) أو اسم العميل أو رقم الهاتف..."
              aria-label="البحث في الطلبات"
              className="w-full pr-11 pl-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-[#03327D] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center gap-2 bg-[#03327D] text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-[#1261B9] transition-colors disabled:opacity-50"
          >
            <Filter className="w-4 h-4" />
            بحث وتطبيق
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              disabled={isPending}
              className="inline-flex items-center justify-center gap-1.5 border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-50 disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              إعادة ضبط
            </button>
          )}
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">
              حالة الطلب
            </label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                pushFilters({ status: e.target.value, page: 1 });
              }}
              aria-label="تصفية حسب حالة الطلب"
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-[#03327D] focus:outline-none"
            >
              <option value="all">كل الحالات</option>
              {ORDER_STATUS_FLOW.map((s) => (
                <option key={s} value={s}>
                  {ORDER_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">
              من تاريخ
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  pushFilters({ dateFrom: e.target.value, page: 1 });
                }}
                aria-label="من تاريخ"
                className="w-full rounded-xl border border-gray-200 pr-9 pl-3 py-2.5 text-sm focus:border-[#03327D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">
              إلى تاريخ
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  pushFilters({ dateTo: e.target.value, page: 1 });
                }}
                aria-label="إلى تاريخ"
                className="w-full rounded-xl border border-gray-200 pr-9 pl-3 py-2.5 text-sm focus:border-[#03327D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">
              الترتيب
            </label>
            <select
              value={sort}
              onChange={(e) => {
                const next = e.target.value as OrderSortKey;
                setSort(next);
                pushFilters({ sort: next, page: 1 });
              }}
              aria-label="ترتيب الطلبات"
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-[#03327D] focus:outline-none"
            >
              <option value="newest">الأحدث أولاً</option>
              <option value="oldest">الأقدم أولاً</option>
              <option value="total_desc">الأعلى قيمة</option>
              <option value="total_asc">الأقل قيمة</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div
        className={`bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden transition-opacity ${
          isPending ? "opacity-60" : ""
        }`}
      >
        {orders.length === 0 ? (
          <AdminEmptyState
            icon={ShoppingBag}
            title="لا توجد طلبات"
            description={
              hasActiveFilters
                ? "لا توجد طلبات مطابقة لعوامل البحث والتصفية الحالية."
                : "لم يتم تسجيل أي طلبات حتى الآن. ستظهر الطلبات الجديدة هنا فور إتمام العملاء للطلب."
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3 font-bold">رقم الطلب</th>
                    <th className="p-3 font-bold">العميل</th>
                    <th className="p-3 font-bold">رقم الهاتف</th>
                    <th className="p-3 font-bold">تاريخ الطلب</th>
                    <th className="p-3 font-bold">الإجمالي</th>
                    <th className="p-3 font-bold">الحالة</th>
                    <th className="p-3 font-bold text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-t border-gray-100 hover:bg-gray-50/60"
                    >
                      <td className="p-3 font-black text-[#03327D]" dir="ltr">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="hover:underline"
                        >
                          {order.order_number}
                        </Link>
                      </td>
                      <td className="p-3 font-bold text-gray-800">
                        {order.customer_name}
                      </td>
                      <td className="p-3 text-gray-600" dir="ltr">
                        {order.customer_phone}
                      </td>
                      <td className="p-3 text-xs text-gray-500 whitespace-nowrap">
                        {new Date(order.created_at).toLocaleString("ar-EG", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="p-3 font-black text-[#03327D] whitespace-nowrap">
                        {formatPrice(Number(order.product_subtotal))}
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-bold ${
                            ORDER_STATUS_STYLES[order.status]
                          }`}
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            title="تفاصيل الطلب"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#03327D] bg-blue-50 hover:bg-blue-100"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            التفاصيل
                          </Link>
                          <a
                            href={buildCustomerWhatsAppUrl({
                              phone: order.customer_phone,
                              orderNumber: order.order_number,
                              customerName: order.customer_name,
                              status: order.status,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="تواصل عبر واتساب"
                            className="p-1.5 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 p-4 border-t border-gray-100">
                <button
                  onClick={() => pushFilters({ page: Math.max(1, page - 1) })}
                  disabled={page <= 1 || isPending}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold disabled:opacity-40 hover:bg-gray-50"
                >
                  السابق
                </button>
                <span className="text-sm text-gray-600">
                  صفحة {page} من {totalPages}
                </span>
                <button
                  onClick={() =>
                    pushFilters({ page: Math.min(totalPages, page + 1) })
                  }
                  disabled={page >= totalPages || isPending}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold disabled:opacity-40 hover:bg-gray-50"
                >
                  التالي
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
