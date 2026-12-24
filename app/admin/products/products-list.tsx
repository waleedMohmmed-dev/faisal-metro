"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUpDown,
  Eye,
  Star,
  Flame,
  Tag,
  CheckCircle2,
  XCircle,
  ImageOff,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { deleteProduct } from "./create-actions";
import { formatPrice } from "@/lib/format-price";

export interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  categories: { name: string } | null;
  price: number;
  previous_price: number | null;
  image_url: string;
  is_available: boolean;
  is_best_seller: boolean;
  is_most_requested: boolean;
  is_on_sale: boolean;
  is_featured: boolean;
  updated_at: string;
}

type SortKey = "name" | "price" | "updated_at";
type SortDir = "asc" | "desc";
type AvailabilityFilter = "all" | "available" | "unavailable";
type PromoFilter = "all" | "best_seller" | "most_requested" | "on_sale" | "featured";

const PAGE_SIZE = 20;

export function ProductsList({ initialProducts }: { initialProducts: AdminProductRow[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [promo, setPromo] = useState<PromoFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("updated_at");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

  const [pendingDelete, setPendingDelete] = useState<AdminProductRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    initialProducts.forEach((p) => {
      if (p.categories?.name) map.set(p.category_id, p.categories.name);
    });
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1], "ar"));
  }, [initialProducts]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    let rows = initialProducts.filter((p) => {
      if (term && !p.name.toLowerCase().includes(term)) return false;
      if (categoryId !== "all" && p.category_id !== categoryId) return false;
      if (availability === "available" && !p.is_available) return false;
      if (availability === "unavailable" && p.is_available) return false;
      if (promo === "best_seller" && !p.is_best_seller) return false;
      if (promo === "most_requested" && !p.is_most_requested) return false;
      if (promo === "on_sale" && !p.is_on_sale) return false;
      if (promo === "featured" && !p.is_featured) return false;
      return true;
    });

    rows = [...rows].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name, "ar");
      else if (sortKey === "price") cmp = Number(a.price) - Number(b.price);
      else cmp = new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
      return sortDir === "asc" ? cmp : -cmp;
    });

    return rows;
  }, [initialProducts, search, categoryId, availability, promo, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortDir(key === "name" ? "asc" : "desc");
    }
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setDeleting(true);
    startTransition(async () => {
      const result = await deleteProduct(target.id);
      setDeleting(false);
      if (result.success) {
        toast.success(`تم حذف المنتج «${target.name}» بنجاح.`);
        setPendingDelete(null);
        router.refresh();
      } else {
        toast.error(result.error ?? "تعذر حذف المنتج.");
        setPendingDelete(null);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-gray-200">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-[#03327D] tracking-tight">المنتجات</h2>
          <p className="text-sm text-gray-600">
            إدارة كاملة لكتالوج المتجر — الإضافة والتعديل والحذف والتصنيفات.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center gap-2 bg-[#03327D] text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-[#1261B9] transition-colors"
        >
          <Plus className="w-4 h-4" />
          إضافة منتج جديد
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-4 space-y-3">
        <div className="relative">
          <Search className="absolute inset-y-0 right-3 my-auto text-gray-400 w-5 h-5 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="ابحث باسم المنتج..."
            aria-label="البحث باسم المنتج"
            className="w-full pr-11 pl-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-[#03327D] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            aria-label="تصفية حسب الفئة"
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-[#03327D] focus:outline-none"
          >
            <option value="all">كل الفئات</option>
            {categories.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value as AvailabilityFilter);
              setPage(1);
            }}
            aria-label="تصفية حسب التوفر"
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-[#03327D] focus:outline-none"
          >
            <option value="all">كل حالات التوفر</option>
            <option value="available">متوفر</option>
            <option value="unavailable">غير متوفر</option>
          </select>

          <select
            value={promo}
            onChange={(e) => {
              setPromo(e.target.value as PromoFilter);
              setPage(1);
            }}
            aria-label="تصفية حسب التصنيف الترويجي"
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-[#03327D] focus:outline-none"
          >
            <option value="all">كل التصنيفات</option>
            <option value="best_seller">الأكثر مبيعاً</option>
            <option value="most_requested">الأكثر طلباً</option>
            <option value="on_sale">عليه خصم</option>
            <option value="featured">منتج مميز</option>
          </select>
        </div>

        <p className="text-xs text-gray-500">
          عدد النتائج: <span className="font-bold text-[#03327D]">{filtered.length}</span> من أصل{" "}
          {initialProducts.length}
        </p>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <AdminEmptyState
            icon={ImageOff}
            title="لا توجد منتجات مطابقة"
            description="جرّب تغيير كلمات البحث أو إزالة عوامل التصفية. إذا كان الكتالوج فارغاً، ابدأ بإضافة منتج جديد."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3 font-bold">الصورة</th>
                    <th className="p-3 font-bold">
                      <button onClick={() => toggleSort("name")} className="inline-flex items-center gap-1 hover:text-[#03327D]">
                        الاسم <ArrowUpDown className="w-3.5 h-3.5" />
                      </button>
                    </th>
                    <th className="p-3 font-bold">الفئة</th>
                    <th className="p-3 font-bold">
                      <button onClick={() => toggleSort("price")} className="inline-flex items-center gap-1 hover:text-[#03327D]">
                        السعر <ArrowUpDown className="w-3.5 h-3.5" />
                      </button>
                    </th>
                    <th className="p-3 font-bold">الحالة</th>
                    <th className="p-3 font-bold">التصنيفات</th>
                    <th className="p-3 font-bold">
                      <button onClick={() => toggleSort("updated_at")} className="inline-flex items-center gap-1 hover:text-[#03327D]">
                        آخر تعديل <ArrowUpDown className="w-3.5 h-3.5" />
                      </button>
                    </th>
                    <th className="p-3 font-bold text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((p) => (
                    <tr key={p.id} className="border-t border-gray-100 hover:bg-gray-50/60">
                      <td className="p-3">
                        {p.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.image_url}
                            alt={p.name}
                            width={44}
                            height={44}
                            loading="lazy"
                            className="w-11 h-11 rounded-lg object-cover border border-gray-200 bg-white"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                            <ImageOff className="w-4 h-4" />
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <p className="font-bold text-[#03327D]">{p.name}</p>
                        <p className="text-xs text-gray-400" dir="ltr">
                          {p.slug}
                        </p>
                      </td>
                      <td className="p-3 text-gray-600">{p.categories?.name ?? "—"}</td>
                      <td className="p-3 whitespace-nowrap">
                        <span className="font-bold text-[#03327D]">{formatPrice(Number(p.price))}</span>
                        {p.is_on_sale && p.previous_price != null && (
                          <span className="block text-xs text-gray-400 line-through">
                            {formatPrice(Number(p.previous_price))}
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        {p.is_available ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg">
                            <CheckCircle2 className="w-3.5 h-3.5" /> متوفر
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-50 px-2 py-1 rounded-lg">
                            <XCircle className="w-3.5 h-3.5" /> غير متوفر
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1.5">
                          {p.is_best_seller && (
                            <span title="الأكثر مبيعاً" className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded-lg">
                              <Star className="w-3 h-3" /> مبيعاً
                            </span>
                          )}
                          {p.is_most_requested && (
                            <span title="الأكثر طلباً" className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-700 bg-orange-50 px-2 py-1 rounded-lg">
                              <Flame className="w-3 h-3" /> طلباً
                            </span>
                          )}
                          {p.is_on_sale && (
                            <span title="عليه خصم" className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-1 rounded-lg">
                              <Tag className="w-3 h-3" /> خصم
                            </span>
                          )}
                          {p.is_featured && (
                            <span title="منتج مميز" className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-1 rounded-lg">
                              <Eye className="w-3 h-3" /> مميز
                            </span>
                          )}
                          {!p.is_best_seller && !p.is_most_requested && !p.is_on_sale && !p.is_featured && (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-xs text-gray-500 whitespace-nowrap">
                        {new Date(p.updated_at).toLocaleDateString("ar-EG", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1">
                          <Link
                            href={`/products/${p.slug}`}
                            target="_blank"
                            title="عرض في المتجر"
                            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-[#03327D]"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link
                            href={`/admin/products/${p.id}/edit`}
                            title="تعديل"
                            className="p-2 rounded-lg text-[#1261B9] hover:bg-blue-50"
                          >
                            <Pencil className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => setPendingDelete(p)}
                            title="حذف"
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 p-4 border-t border-gray-100">
                <button
                  onClick={() => setPage(Math.max(1, safePage - 1))}
                  disabled={safePage === 1}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold disabled:opacity-40 hover:bg-gray-50"
                >
                  السابق
                </button>
                <span className="text-sm text-gray-600">
                  صفحة {safePage} من {totalPages}
                </span>
                <button
                  onClick={() => setPage(Math.min(totalPages, safePage + 1))}
                  disabled={safePage === totalPages}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold disabled:opacity-40 hover:bg-gray-50"
                >
                  التالي
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete confirmation dialog */}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => (deleting ? null : setPendingDelete(null))}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-4" dir="rtl">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 shrink-0 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-black text-lg text-[#03327D]">تأكيد حذف المنتج</h3>
                <p className="text-sm text-gray-600">
                  هل أنت متأكد من حذف المنتج{" "}
                  <span className="font-bold text-[#03327D]">«{pendingDelete.name}»</span>؟ لا يمكن
                  التراجع عن هذه العملية من لوحة التحكم.
                </p>
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2 mt-2">
                  ملاحظة: سجلات الطلبات السابقة تحتفظ بنسخة من بيانات المنتج ولن تتأثر بالحذف.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 justify-end pt-2">
              <button
                onClick={() => setPendingDelete(null)}
                disabled={deleting}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                إلغاء
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting || isPending}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                {deleting ? "جاري الحذف..." : "حذف نهائي"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
