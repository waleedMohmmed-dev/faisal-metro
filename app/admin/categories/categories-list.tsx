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
  CheckCircle2,
  XCircle,
  ImageOff,
  Loader2,
  AlertTriangle,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import type { AdminCategoryWithCount } from "./actions";
import { deleteCategory, reassignAndDeleteCategory } from "./create-actions";

type SortKey = "sort_order" | "name" | "product_count" | "updated_at";
type SortDir = "asc" | "desc";
type StatusFilter = "all" | "active" | "inactive";

const PAGE_SIZE = 20;

export function CategoriesList({
  initialCategories,
}: {
  initialCategories: AdminCategoryWithCount[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("sort_order");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [page, setPage] = useState(1);

  const [pendingDelete, setPendingDelete] =
    useState<AdminCategoryWithCount | null>(null);
  const [targetCategoryId, setTargetCategoryId] = useState("");
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    let rows = initialCategories.filter((c) => {
      if (
        term &&
        !c.name.toLowerCase().includes(term) &&
        !(c.description ?? "").toLowerCase().includes(term)
      ) {
        return false;
      }
      if (statusFilter === "active" && !c.is_active) return false;
      if (statusFilter === "inactive" && c.is_active) return false;
      return true;
    });

    rows = [...rows].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "sort_order") cmp = a.sort_order - b.sort_order;
      else if (sortKey === "name") cmp = a.name.localeCompare(b.name, "ar");
      else if (sortKey === "product_count")
        cmp = a.product_count - b.product_count;
      else
        cmp =
          new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
      return sortDir === "asc" ? cmp : -cmp;
    });

    return rows;
  }, [initialCategories, search, statusFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortDir(key === "updated_at" ? "desc" : "asc");
    }
  };

  const openDeleteDialog = (cat: AdminCategoryWithCount) => {
    setPendingDelete(cat);
    const firstAlternative = initialCategories.find((c) => c.id !== cat.id);
    setTargetCategoryId(firstAlternative?.id ?? "");
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setDeleting(true);
    startTransition(async () => {
      const result =
        target.product_count > 0 && targetCategoryId
          ? await reassignAndDeleteCategory(target.id, targetCategoryId)
          : await deleteCategory(target.id);

      setDeleting(false);
      if (result.success) {
        toast.success(
          target.product_count > 0
            ? `تم نقل المنتجات وحذف الفئة «${target.name}» بنجاح.`
            : `تم حذف الفئة «${target.name}» بنجاح.`
        );
        setPendingDelete(null);
        router.refresh();
      } else {
        toast.error(result.error ?? "تعذر حذف الفئة.");
      }
    });
  };

  const otherCategories = useMemo(
    () =>
      pendingDelete
        ? initialCategories.filter((c) => c.id !== pendingDelete.id)
        : [],
    [initialCategories, pendingDelete]
  );

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-gray-200">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-[#03327D] tracking-tight">
            الفئات
          </h2>
          <p className="text-sm text-gray-600">
            إدارة فئات المتجر — الإضافة والتعديل والترتيب والتحكم في الظهور.
          </p>
        </div>
        <Link
          href="/admin/categories/new"
          className="inline-flex items-center justify-center gap-2 bg-[#03327D] text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-[#1261B9] transition-colors"
        >
          <Plus className="w-4 h-4" />
          إضافة فئة جديدة
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="absolute inset-y-0 right-3 my-auto text-gray-400 w-5 h-5 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="ابحث باسم الفئة أو الوصف..."
              aria-label="البحث باسم الفئة"
              className="w-full pr-11 pl-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-[#03327D] focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter);
              setPage(1);
            }}
            aria-label="تصفية حسب الحالة"
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-[#03327D] focus:outline-none"
          >
            <option value="all">كل الحالات</option>
            <option value="active">نشطة (معروضة)</option>
            <option value="inactive">غير نشطة (مخفية)</option>
          </select>
        </div>

        <p className="text-xs text-gray-500">
          عدد النتائج:{" "}
          <span className="font-bold text-[#03327D]">{filtered.length}</span> من
          أصل {initialCategories.length}
        </p>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <AdminEmptyState
            icon={Layers}
            title="لا توجد فئات مطابقة"
            description="جرّب تغيير كلمات البحث أو إزالة عوامل التصفية، أو أضف فئة جديدة."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3 font-bold">الصورة</th>
                    <th className="p-3 font-bold">
                      <button
                        onClick={() => toggleSort("name")}
                        className="inline-flex items-center gap-1 hover:text-[#03327D]"
                      >
                        الاسم <ArrowUpDown className="w-3.5 h-3.5" />
                      </button>
                    </th>
                    <th className="p-3 font-bold">الوصف</th>
                    <th className="p-3 font-bold">
                      <button
                        onClick={() => toggleSort("product_count")}
                        className="inline-flex items-center gap-1 hover:text-[#03327D]"
                      >
                        المنتجات <ArrowUpDown className="w-3.5 h-3.5" />
                      </button>
                    </th>
                    <th className="p-3 font-bold">
                      <button
                        onClick={() => toggleSort("sort_order")}
                        className="inline-flex items-center gap-1 hover:text-[#03327D]"
                      >
                        الترتيب <ArrowUpDown className="w-3.5 h-3.5" />
                      </button>
                    </th>
                    <th className="p-3 font-bold">الحالة</th>
                    <th className="p-3 font-bold">
                      <button
                        onClick={() => toggleSort("updated_at")}
                        className="inline-flex items-center gap-1 hover:text-[#03327D]"
                      >
                        آخر تعديل <ArrowUpDown className="w-3.5 h-3.5" />
                      </button>
                    </th>
                    <th className="p-3 font-bold text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((c) => (
                    <tr
                      key={c.id}
                      className="border-t border-gray-100 hover:bg-gray-50/60"
                    >
                      <td className="p-3">
                        {c.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={c.image_url}
                            alt={c.name}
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
                        <p className="font-bold text-[#03327D]">{c.name}</p>
                        <p className="text-xs text-gray-400" dir="ltr">
                          {c.slug}
                        </p>
                      </td>
                      <td className="p-3 text-gray-600 max-w-xs truncate">
                        {c.description || "—"}
                      </td>
                      <td className="p-3">
                        <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-1 rounded-lg bg-blue-50 text-[#03327D] text-xs font-bold">
                          {c.product_count}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-gray-700">
                        {c.sort_order}
                      </td>
                      <td className="p-3">
                        {c.is_active ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg">
                            <CheckCircle2 className="w-3.5 h-3.5" /> نشطة
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-50 px-2 py-1 rounded-lg">
                            <XCircle className="w-3.5 h-3.5" /> غير نشطة
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-xs text-gray-500 whitespace-nowrap">
                        {new Date(c.updated_at).toLocaleDateString("ar-EG", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1">
                          {c.is_active && (
                            <Link
                              href={`/categories/${c.slug}`}
                              target="_blank"
                              title="عرض في المتجر"
                              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-[#03327D]"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                          )}
                          <Link
                            href={`/admin/categories/${c.id}/edit`}
                            title="تعديل"
                            className="p-2 rounded-lg text-[#1261B9] hover:bg-blue-50"
                          >
                            <Pencil className="w-4 h-4" />
                          </Link>
                          {c.id !== "cat-offers" && (
                            <button
                              onClick={() => openDeleteDialog(c)}
                              title="حذف"
                              className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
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
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => (deleting ? null : setPendingDelete(null))}
            aria-hidden="true"
          />
          <div
            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-4"
            dir="rtl"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 shrink-0 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-black text-lg text-[#03327D]">
                  {pendingDelete.product_count > 0
                    ? "الفئة مرتبطة بمنتجات"
                    : "تأكيد حذف الفئة"}
                </h3>
                {pendingDelete.product_count > 0 ? (
                  <>
                    <p className="text-sm text-gray-600">
                      لا يمكن حذف الفئة{" "}
                      <span className="font-bold text-[#03327D]">
                        «{pendingDelete.name}»
                      </span>{" "}
                      مباشرة لأنها تحتوي على{" "}
                      <span className="font-bold text-red-600">
                        {pendingDelete.product_count} منتج
                      </span>
                      .
                    </p>
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                      لحماية المنتجات والطلبات السابقة، يمكنك اختيار فئة بديلة
                      لنقل جميع المنتجات إليها قبل الحذف، أو إلغاء الحذف وتعطيل
                      الفئة من صفحة التعديل.
                    </p>
                    {otherCategories.length > 0 && (
                      <div className="pt-2">
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          نقل المنتجات إلى الفئة:
                        </label>
                        <select
                          value={targetCategoryId}
                          onChange={(e) => setTargetCategoryId(e.target.value)}
                          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-[#03327D] focus:outline-none"
                        >
                          {otherCategories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-gray-600">
                    هل أنت متأكد من حذف الفئة{" "}
                    <span className="font-bold text-[#03327D]">
                      «{pendingDelete.name}»
                    </span>
                    ؟ لا تحتوي هذه الفئة على أي منتجات.
                  </p>
                )}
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
                disabled={
                  deleting ||
                  isPending ||
                  (pendingDelete.product_count > 0 && !targetCategoryId)
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                {deleting
                  ? "جاري التنفيذ..."
                  : pendingDelete.product_count > 0
                  ? "نقل المنتجات وحذف الفئة"
                  : "حذف نهائي"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
