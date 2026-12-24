"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Save,
  Upload,
  X,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import type { AdminCategoryWithCount } from "./actions";
import {
  createCategory,
  updateCategory,
  uploadCategoryImage,
} from "./create-actions";

const inputClass =
  "w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#03327D] focus:outline-none disabled:bg-gray-50 disabled:text-gray-400";

const labelClass = "block text-sm font-bold text-gray-700 mb-1.5";

export default function CategoryForm({
  mode,
  initial,
}: {
  mode: "create" | "edit";
  initial?: AdminCategoryWithCount | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [sortOrder, setSortOrder] = useState(
    initial?.sort_order != null ? String(initial.sort_order) : "0"
  );
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? "");
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleImageChange = async (file: File) => {
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      toast.error(
        "نوع ملف غير مدعوم. يُرجى اختيار صورة JPEG أو PNG أو WebP أو GIF."
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("حجم الصورة يتجاوز 5 ميغابايت. يُرجى اختيار صورة أصغر.");
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const result = await uploadCategoryImage(form);
      if (result.error) {
        toast.error(result.error);
      } else if (result.url) {
        setImageUrl(result.url);
        toast.success("تم رفع صورة الفئة بنجاح.");
      }
    } catch {
      toast.error("تعذر رفع الصورة. يُرجى المحاولة مرة أخرى.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!name.trim()) {
      errors.name = "اسم الفئة مطلوب.";
    }
    const parsedOrder = Number(sortOrder || "0");
    if (
      Number.isNaN(parsedOrder) ||
      !Number.isInteger(parsedOrder) ||
      parsedOrder < 0
    ) {
      errors.sortOrder = "ترتيب العرض يجب أن يكون رقماً صحيحاً غير سالب.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submit = () => {
    if (!validate()) {
      toast.error("الرجاء تصحيح الأخطاء قبل الحفظ.");
      return;
    }

    const formData = new FormData();
    formData.set("name", name.trim());
    formData.set("description", description.trim());
    formData.set("image_url", imageUrl.trim());
    formData.set("sort_order", sortOrder || "0");
    formData.set("is_active", isActive ? "on" : "");

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createCategory(formData)
          : await updateCategory(initial!.id, formData);

      if (result.success) {
        toast.success(
          mode === "create"
            ? "تمت إضافة الفئة بنجاح."
            : "تم حفظ تعديلات الفئة بنجاح."
        );
        router.push("/admin/categories");
        router.refresh();
      } else {
        toast.error(result.error ?? "حدث خطأ غير متوقع أثناء الحفظ.");
      }
    });
  };

  const toggleClass = (active: boolean) =>
    `flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition-colors w-full ${
      active
        ? "border-[#03327D] bg-blue-50 text-[#03327D]"
        : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
    }`;

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-gray-200">
        <h2 className="text-2xl font-black text-[#03327D] tracking-tight">
          {mode === "create" ? "إضافة فئة جديدة" : "تعديل الفئة"}
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          {mode === "create"
            ? "أدخل بيانات الفئة الجديدة. الحقول المعلّمة بـ * مطلوبة."
            : "عدّل بيانات الفئة واحفظ التغييرات."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-4">
            <h3 className="font-black text-[#03327D]">البيانات الأساسية</h3>

            <div>
              <label className={labelClass}>
                اسم الفئة <span className="text-red-500">*</span>
              </label>
              <input
                className={inputClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: منتجات الألبان والبيض"
              />
              {fieldErrors.name && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>ترتيب العرض</label>
              <input
                className={inputClass}
                type="number"
                min="0"
                step="1"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
              {fieldErrors.sortOrder && (
                <p className="text-xs text-red-600 mt-1">
                  {fieldErrors.sortOrder}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>الوصف (اختياري)</label>
              <textarea
                className={`${inputClass} min-h-[88px] resize-y`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="وصف قصير للفئة يظهر في صفحة الفئة"
              />
            </div>
          </div>

          {/* Image */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-4">
            <h3 className="font-black text-[#03327D]">صورة الفئة</h3>
            <div className="flex items-center gap-4">
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl}
                  alt="معاينة الفئة"
                  className="w-24 h-24 rounded-xl object-cover border border-gray-200 bg-white"
                />
              ) : (
                <div className="w-24 h-24 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400">
                  <Upload className="w-6 h-6" />
                </div>
              )}
              <div className="flex-1 space-y-2">
                <label className="block text-xs text-gray-500">
                  الصور المسموحة: JPEG، PNG، WebP، GIF — بحد أقصى 5 ميغابايت.
                  تُحفظ الصور الجديدة في Supabase Storage وتبقى الصور الحالية
                  سليمة ما لم يتم استبدالها.
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleImageChange(file);
                  }}
                  className="block w-full text-sm text-gray-600 file:me-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-[#03327D] file:text-white file:font-bold hover:file:bg-[#1261B9]"
                  disabled={uploading}
                />
                {uploading && (
                  <p className="flex items-center gap-2 text-xs text-[#03327D] font-bold">
                    <Loader2 className="w-4 h-4 animate-spin" /> جاري رفع
                    الصورة...
                  </p>
                )}
                {imageUrl && !uploading && (
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg"
                  >
                    <X className="w-3.5 h-3.5" /> إزالة الصورة الحالية
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Status & Submit */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-3">
            <h3 className="font-black text-[#03327D]">حالة الظهور</h3>
            <p className="text-xs text-gray-500">
              الفئات النشطة تظهر في المتجر العام. تعطيل الفئة يخفيها مع منتجاتها
              من القوائم العامة دون حذف البيانات.
            </p>
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              className={toggleClass(isActive)}
            >
              {isActive ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}
              {isActive ? "نشطة (معروضة في المتجر)" : "غير نشطة (مخفية)"}
            </button>
            {mode === "edit" && initial && (
              <p className="text-xs text-gray-500 pt-1">
                عدد المنتجات المرتبطة بهذه الفئة:{" "}
                <span className="font-bold text-[#03327D]">
                  {initial.product_count}
                </span>
              </p>
            )}
          </div>

          <button
            onClick={submit}
            disabled={isPending || uploading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#03327D] text-white py-3.5 text-sm font-bold shadow-lg hover:bg-[#1261B9] disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            {isPending
              ? "جاري الحفظ..."
              : mode === "create"
              ? "حفظ الفئة"
              : "حفظ التعديلات"}
          </button>
        </div>
      </div>
    </div>
  );
}
