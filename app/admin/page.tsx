import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { AdminUnavailableNotice } from "@/components/admin/admin-unavailable-notice";
import { getAllProducts, getCategories, getMostRequested } from "@/lib/catalog";
import { formatPrice } from "@/lib/format-price";
import { getOrderStats, type DashboardOrderStats } from "./server-actions";
import { Package, Layers, AlertCircle, ShoppingBag } from "lucide-react";

export default async function AdminDashboard() {
  const [products, categories, mostRequested] = await Promise.all([
    getAllProducts().catch(() => []),
    getCategories().catch(() => []),
    getMostRequested().catch(() => []),
  ]);

  let orderStats: DashboardOrderStats | null = null;
  try {
    orderStats = await getOrderStats();
  } catch {
    orderStats = null;
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="الرئيسية"
        description="نظرة عامة على بيانات المتجر والطلبات"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <AdminStatCard
          title="المنتجات"
          value={products.length}
          icon={Package}
          trend={`${products.filter((p) => p.isAvailable).length} متوفرة`}
        />
        <AdminStatCard
          title="الفئات"
          value={categories.length}
          icon={Layers}
          trend={`${categories.length} فئة`}
        />
        <AdminStatCard
          title="طلبات قيد التأكيد"
          value={orderStats ? orderStats.pendingOrders : "—"}
          icon={AlertCircle}
          isUnavailable={!orderStats}
        />
        <AdminStatCard
          title="المنتجات الأكثر طلباً"
          value={mostRequested.length}
          icon={Package}
          trend={`${mostRequested.filter((p) => p.isAvailable).length} متوفرة`}
        />
      </div>

      {/* Orders Overview Section */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-[#03327D] flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            ملخص الطلبات
          </h3>
          <Link
            href="/admin/orders"
            className="text-sm font-bold text-[#1261B9] hover:text-[#03327D]"
          >
            إدارة الطلبات ←
          </Link>
        </div>

        {orderStats ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-xs text-gray-500 font-bold">إجمالي الطلبات</p>
              <p className="text-2xl font-black text-[#03327D] mt-1">
                {orderStats.totalOrders}
              </p>
            </div>
            <div className="bg-amber-50/70 rounded-xl p-4 text-center">
              <p className="text-xs text-amber-800 font-bold">قيد التأكيد</p>
              <p className="text-2xl font-black text-amber-800 mt-1">
                {orderStats.pendingOrders}
              </p>
            </div>
            <div className="bg-blue-50/70 rounded-xl p-4 text-center">
              <p className="text-xs text-[#03327D] font-bold">تم التأكيد</p>
              <p className="text-2xl font-black text-[#03327D] mt-1">
                {orderStats.confirmedOrders}
              </p>
            </div>
            <div className="bg-emerald-50/70 rounded-xl p-4 text-center">
              <p className="text-xs text-emerald-800 font-bold">مكتملة</p>
              <p className="text-2xl font-black text-emerald-800 mt-1">
                {orderStats.completedOrders}
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center col-span-2 sm:col-span-1">
              <p className="text-xs text-gray-500 font-bold">
                إجمالي قيمة الطلبات
              </p>
              <p className="text-xl font-black text-[#03327D] mt-1">
                {formatPrice(orderStats.totalOrderValue)}
              </p>
            </div>
          </div>
        ) : (
          <AdminUnavailableNotice message="تعذر تحميل إحصائيات الطلبات حالياً." />
        )}
      </div>
    </div>
  );
}
