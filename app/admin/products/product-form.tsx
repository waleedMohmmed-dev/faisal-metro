"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Plus, Upload, X, AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { createProduct, updateProduct, uploadProductImage } from "./create-actions";

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
}

export interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  price: number;
  previous_price: number | null;
  image_url: string;
  description: string;
  brand: string | null;
  unit: string;
  is_available: boolean;
  is_best_seller: boolean;
  is_most_requested: boolean;
  is_on_sale: boolean;
  is_featured: boolean;
  sort_order: number;
}

const inputClass =
  "w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#03327D] focus:outline-none disabled:bg-gray-50 disabled:text-gray-400";

const labelClass = "block text-sm font-bold text-gray-700 mb-1.5";

export default function ProductForm({
  categories,
  mode,
  initial,
}: {
  categories: AdminCategory[];
  mode: "create" | "edit";
  initial?: AdminProductRow | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const [name, setName] = useState(initial?.name ?? "");
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [previousPrice, setPreviousPrice] = useState(
    initial?.previous_price != null ? String(initial.previous_price) : ""
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [brand, setBrand] = useState(initial?.brand ?? "");
  const [unit, setUnit] = useState(initial?.unit ?? "");
  const [sortOrder, setSortOrder] = useState(initial?.sort_order != null ? String(initial.sort_order) : "0");
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? "");
  const [isAvailable, setIsAvailable] = useState(initial?.is_available ?? true);
  const [isBestSeller, setIsBestSeller] = useState(initial?.is_best_seller ?? false);
  const [isMostRequested, setIsMostRequested] = useState(initial?.is_most_requested ?? false);
  const [isOnSale, setIsOnSale] = useState(initial?.is_on_sale ?? false);
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // When toggling the sale on, auto-suggest the current price as the
  // struck-through "before" price if the owner hasn't set one yet. Kept as a
  // plain handler (not an effect) to avoid setting state inside an effect.
  const toggleOnSale = () => {
    const next = !isOnSale;
    setIsOnSale(next);
    if (next && previousPrice === "" && price !== "") {
      setPreviousPrice(price);
    }
  };

  const handleImageChange = async (file: File) => {
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      toast.error("نوع ملف غير مدعوم. يُرجى اختيار صورة JPEG أو PNG أو WebP أو GIF.");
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
      const result = await uploadProductImage(form);
      if (result.error) {
        toast.error(result.error);
      } else if (result.url) {
        setImageUrl(result.url);
        toast.success("تم رفع الصورة بنجاح.");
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
    if (!name.trim()) errors.name = "اسم المنتج مطلوب.";
    if (!categoryId) errors.categoryId = "يُرجى اختيار فئة صالحة.";
    const parsedPrice = Number(price);
    if (price === "" || Number.isNaN(parsedPrice)) errors.price = "يُرجى إدخال سعر صالح.";
    else if (parsedPrice <= 0) errors.price = "يجب أن يكون السعر أكبر من صفر.";

    if (previousPrice !== "") {
      const prev = Number(previousPrice);
      if (Number.isNaN(prev) || prev < 0) errors.previousPrice = "سعر الخصم غير صالح.";
      else if (!Number.isNaN(parsedPrice) && prev <= parsedPrice)
        errors.previousPrice = "السعر قبل الخصم يجب أن يكون أعلى من السعر الحالي.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submit = () => {
    if (!validate()) {
      toast.error("الرجاء تصحيح الأخطاء المارة باللون الأحمر قبل الحفظ.");
      return;
    }

    const formData = new FormData();
    formData.set("name", name.trim());
    formData.set("category_id", categoryId);
    formData.set("price", String(Number(price)));
    formData.set("description", description.trim());
    formData.set("brand", brand.trim());
    formData.set("unit", unit.trim());
    formData.set("image_url", imageUrl);
    formData.set("sort_order", sortOrder || "0");
    formData.set("is_available", isAvailable ? "on" : "");
    formData.set("is_best_seller", isBestSeller ? "on" : "");
    formData.set("is_most_requested", isMostRequested ? "on" : "");
    formData.set("is_on_sale", isOnSale ? "on" : "");
    formData.set("is_featured", isFeatured ? "on" : "");
    formData.set("previous_price", previousPrice);

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createProduct(formData)
          : await updateProduct(initial!.id, formData);

      if (result.success) {
        toast.success(mode === "create" ? "تمت إضافة المنتج بنجاح." : "تم حفظ التعديلات بنجاح.");
        router.push("/admin/products");
        router.refresh();
      } else {
        toast.error(result.error ?? "حدث خطأ غير متوقع أثناء الحفظ.");
      }
    });
  };

  const toggleClass = (active: boolean) =>
    `flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition-colors ${
      active
        ? "border-[#03327D] bg-blue-50 text-[#03327D]"
        : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
    }`;

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-gray-200">
        <h2 className="text-2xl font-black text-[#03327D] tracking-tight">
          {mode === "create" ? "إضافة منتج جديد" : "تعديل المنتج"}
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          {mode === "create"
            ? "أدخل بيانات المنتج. الحقول المعلّمة بـ * مطلوبة."
            : "عدّل بيانات المنتج واحفظ التعديلات."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main fields */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-4">
            <h3 className="font-black text-[#03327D]">البيانات الأساسية</h3>

            <div>
              <label className={labelClass}>
                اسم المنتج <span className="text-red-500">*</span>
              </label>
              <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: حليب المراعي" />
              {fieldErrors.name && <p className="text-xs text-red-600 mt-1">{fieldErrors.name}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>
                  الفئة <span className="text-red-500">*</span>
                </label>
                <select className={inputClass} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <option value="" disabled>
                    اختر فئة...
                  </option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.categoryId && <p className="text-xs text-red-600 mt-1">{fieldErrors.categoryId}</p>}
              </div>
              <div>
                <label className={labelClass}>
                  السعر الحالي <span className="text-red-500">*</span>
                </label>
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                />
                {fieldErrors.price && <p className="text-xs text-red-600 mt-1">{fieldErrors.price}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>سعر الخصم (اختياري)</label>
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  step="0.01"
                  value={previousPrice}
                  onChange={(e) => setPreviousPrice(e.target.value)}
                  placeholder="سيُعرض مشطوباً عند تفعيل «عليه خصم»"
                />
                {fieldErrors.previousPrice && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.previousPrice}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>العلامة التجارية (اختياري)</label>
                <input className={inputClass} value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="المراعي" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>وحدة القياس (اختياري)</label>
                <input className={inputClass} value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="مثال: لتر، كيلوجرام" />
              </div>
              <div>
                <label className={labelClass}>ترتيب العرض (اختياري)</label>
                <input className={inputClass} type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
              </div>
            </div>

            <div>
              <label className={labelClass}>الوصف (اختياري)</label>
              <textarea
                className={`${inputClass} min-h-[88px] resize-y`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="وصف قصير للمنتج يظهر للعملاء"
              />
            </div>
          </div>

          {/* Image */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-4">
            <h3 className="font-black text-[#03327D]">صورة المنتج</h3>
            <div className="flex items-center gap-4">
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="معاينة المنتج" className="w-24 h-24 rounded-xl object-cover border border-gray-200 bg-white" />
              ) : (
                <div className="w-24 h-24 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400">
                  <Upload className="w-6 h-6" />
                </div>
              )}
              <div className="flex-1 space-y-2">
                <label className="block text-xs text-gray-500">
                  الصور المسموحة: JPEG، PNG، WebP، GIF — بحد أقصى 5 ميغابايت. تُحفظ الصورة في Supabase Storage وتبقى الصور الحالية سليمة ما لم يتم استبدالها.
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => handleImageChange(e.target.files?.[0] as File)}
                  className="block w-full text-sm text-gray-600 file:me-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-[#03327D] file:text-white file:font-bold hover:file:bg-[#1261B9]"
                  disabled={uploading}
                />
                {uploading && (
                  <p className="flex items-center gap-2 text-xs text-[#03327D] font-bold">
                    <Loader2 className="w-4 h-4 animate-spin" /> جاري رفع الصورة...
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

        {/* Flags */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-3">
            <h3 className="font-black text-[#03327D]">حالة العرض والتوفر</h3>
            <p className="text-xs text-gray-500 -mt-2">
              «متوفر» يتيح الشراء، أما إخفاء المنتج فيمنعه من الظهور في قوائم المتجر العامة.
            </p>
            <button
              type="button"
              onClick={() => setIsAvailable(!isAvailable)}
              className={toggleClass(isAvailable)}
            >
              {isAvailable ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              {isAvailable ? "متوفر للشراء" : "غير متوفر"}
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !isFeatured;
                setIsFeatured(next);
                if (!next) setIsOnSale(false);
              }}
              className={toggleClass(isFeatured)}
            >
              <Upload className="w-4 h-4" />
              {isFeatured ? "منتج مميز (معروض في الواجهة)" : "غير معروض كمنتج مميز"}
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-3">
            <h3 className="font-black text-[#03327D]">التصنيفات الترويجية</h3>
            <button
              type="button"
              onClick={() => setIsBestSeller(!isBestSeller)}
              className={toggleClass(isBestSeller)}
            >
              <Plus className="w-4 h-4" />
              الأكثر مبيعاً
            </button>
            <button
              type="button"
              onClick={() => setIsMostRequested(!isMostRequested)}
              className={toggleClass(isMostRequested)}
            >
              <Plus className="w-4 h-4" />
              الأكثر طلباً
            </button>
            <button
              type="button"
              onClick={toggleOnSale}
              className={toggleClass(isOnSale)}
            >
              <Plus className="w-4 h-4" />
              عليه خصم
            </button>
            {isOnSale && previousPrice === "" && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2">
                فعّل خصم بدون سعر قبل الخصم — يُرجى إدخال «سعر الخصم» في البيانات الأساسية.
              </p>
            )}
          </div>

          <button
            onClick={submit}
            disabled={isPending || uploading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#03327D] text-white py-3.5 text-sm font-bold shadow-lg hover:bg-[#1261B9] disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {isPending ? "جاري الحفظ..." : mode === "create" ? "حفظ المنتج" : "حفظ التعديلات"}
          </button>
        </div>
      </div>
    </div>
  );
}
