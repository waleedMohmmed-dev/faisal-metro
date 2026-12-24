/**
 * Metro El Faisal — Admin Settings Management Form Component
 *
 * Interactive client form for viewing and editing store settings.
 *
 * The live `store_settings` table stores values as JSON objects:
 *   store_address        → { text }
 *   landline             → { number }
 *   working_hours        → { text }
 *   facebook_url         → { url }
 *   whatsapp_group_url   → { url }
 *   whatsapp_numbers     → { primary: { label, number, international }, secondary: {...} }
 *   delivery_messages    → { time_text, free_delivery_text, note }
 */

"use client";

import { useState } from "react";
import { adminUpdateSetting } from "./actions";
import { Save, Loader2, Store, Phone, Truck } from "lucide-react";

interface AdminSettingsFormProps {
  initialSettings: Record<string, unknown>;
}

/** Safely extract a string from a value that may be an object or a string. */
function textOf(value: unknown, field: string): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (typeof obj[field] === "string") return obj[field] as string;
    for (const v of Object.values(obj)) {
      if (typeof v === "string") return v;
    }
  }
  return "";
}

export function AdminSettingsForm({ initialSettings }: AdminSettingsFormProps) {
  const [settings, setSettings] = useState<Record<string, unknown>>(initialSettings);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSave(key: string, value: unknown, successText: string) {
    setSavingKey(key);
    setSuccessMessage(null);
    setErrorMessage(null);

    const res = await adminUpdateSetting(key, value);

    setSavingKey(null);

    if (res.success) {
      setSuccessMessage(successText);
      setTimeout(() => setSuccessMessage(null), 4000);
    } else {
      setErrorMessage(res.error || "فشل الحفظ.");
    }
  }

  // ---- WhatsApp numbers (object shape) ----
  const wa = (settings.whatsapp_numbers ?? {}) as Record<string, unknown>;
  const primaryObj = (wa.primary ?? {}) as Record<string, unknown>;
  const secondaryObj = (wa.secondary ?? {}) as Record<string, unknown>;
  const primaryNumber = textOf(primaryObj, "number");
  const secondaryNumber = textOf(secondaryObj, "number");

  function setWhatsappNumber(key: "primary" | "secondary", val: string) {
    const nextWa: Record<string, unknown> = { ...wa };
    const nextNum = key === "primary" ? primaryNumber : secondaryNumber;
    void nextNum;
    const target = key === "primary" ? primaryObj : secondaryObj;
    const updated: Record<string, unknown> = {
      ...(target ?? {}),
      label: key === "primary" ? "الرقم الرئيسي" : "الرقم الثانوي",
      number: val,
      international: `20${val.replace(/^0/, "")}`,
    };
    nextWa[key] = updated;
    setSettings({ ...settings, whatsapp_numbers: nextWa });
  }

  return (
    <div className="space-y-8 pb-12">
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium">
          {successMessage}
        </div>
      )}
      {errorMessage && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl text-sm font-medium">
          {errorMessage}
        </div>
      )}

      {/* 1. Store Address & Working Hours */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-6">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">معلومات المتجر والعنوان</h2>
            <p className="text-sm text-gray-500">عنوان المتجر وأوقات العمل</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">عنوان المتجر</label>
            <textarea
              rows={2}
              value={textOf(settings.store_address, "text")}
              onChange={(e) => setSettings({ ...settings, store_address: { text: e.target.value } })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
              placeholder="أدخل عنوان المتجر بالتفصيل..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">أوقات العمل</label>
            <input
              type="text"
              value={textOf(settings.working_hours, "text")}
              onChange={(e) => setSettings({ ...settings, working_hours: { text: e.target.value } })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              placeholder="خدمة 24 ساعة"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() =>
                Promise.all([
                  handleSave("store_address", settings.store_address, "تم حفظ عنوان المتجر بنجاح"),
                  handleSave("working_hours", settings.working_hours, "تم حفظ أوقات العمل بنجاح"),
                ])
              }
              disabled={savingKey !== null}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-sm transition-all shadow-xs flex items-center gap-2 disabled:opacity-50"
            >
              {savingKey ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              حفظ العنوان وأوقات العمل
            </button>
          </div>
        </div>
      </div>

      {/* 2. Contact Information & Socials */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-6">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">أرقام التواصل وشبكات التواصل</h2>
            <p className="text-sm text-gray-500">أرقام الواتساب، الهاتف الأرضي، ورابط الفيسبوك والمجموعة</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">رقم الواتساب الرئيسي</label>
            <input
              type="text"
              inputMode="numeric"
              value={primaryNumber}
              onChange={(e) => setWhatsappNumber("primary", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-mono"
              placeholder="01055822824"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">رقم الواتساب الثانوي</label>
            <input
              type="text"
              inputMode="numeric"
              value={secondaryNumber}
              onChange={(e) => setWhatsappNumber("secondary", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-mono"
              placeholder="01115308010"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">رقم الهاتف الأرضي</label>
            <input
              type="text"
              inputMode="numeric"
              value={textOf(settings.landline, "number")}
              onChange={(e) => setSettings({ ...settings, landline: { number: e.target.value } })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-mono"
              placeholder="035372933"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">رابط صفحة فيسبوك</label>
            <input
              type="url"
              value={textOf(settings.facebook_url, "url")}
              onChange={(e) => setSettings({ ...settings, facebook_url: { url: e.target.value } })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-mono text-left"
              dir="ltr"
              placeholder="https://web.facebook.com/..."
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">رابط مجموعة الواتساب</label>
            <input
              type="url"
              value={textOf(settings.whatsapp_group_url, "url")}
              onChange={(e) => setSettings({ ...settings, whatsapp_group_url: { url: e.target.value } })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-mono text-left"
              dir="ltr"
              placeholder="https://chat.whatsapp.com/..."
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={async () => {
              await handleSave("whatsapp_numbers", settings.whatsapp_numbers, "تم حفظ معلومات الواتساب بنجاح");
              await handleSave("landline", settings.landline, "تم حفظ الهاتف الأرضي");
              await handleSave("facebook_url", settings.facebook_url, "تم حفظ رابط الفيسبوك");
              await handleSave("whatsapp_group_url", settings.whatsapp_group_url, "تم حفظ رابط مجموعة الواتساب");
            }}
            disabled={savingKey !== null}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-sm transition-all shadow-xs flex items-center gap-2 disabled:opacity-50"
          >
            {savingKey ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            حفظ معلومات التواصل
          </button>
        </div>
      </div>

      {/* 3. Delivery & Service Messages */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-6">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">معلومات التوصيل والخدمة</h2>
            <p className="text-sm text-gray-500">رسائل التوصيل والشروط المعروضة للعملاء</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">نص مدة التوصيل</label>
            <input
              type="text"
              value={textOf(settings.delivery_messages, "time_text")}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  delivery_messages: {
                    ...((settings.delivery_messages as Record<string, unknown>) ?? {}),
                    time_text: e.target.value,
                  },
                })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              placeholder="مدة توصيل الأوردر من 20 إلى 30 دقيقة"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">نص التوصيل المجاني</label>
            <input
              type="text"
              value={textOf(settings.delivery_messages, "free_delivery_text")}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  delivery_messages: {
                    ...((settings.delivery_messages as Record<string, unknown>) ?? {}),
                    free_delivery_text: e.target.value,
                  },
                })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              placeholder="التوصيل مجاني عند الطلب بـ 1000 جنيه"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">ملاحظة التوصيل العامة</label>
            <input
              type="text"
              value={textOf(settings.delivery_messages, "note")}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  delivery_messages: {
                    ...((settings.delivery_messages as Record<string, unknown>) ?? {}),
                    note: e.target.value,
                  },
                })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              placeholder="خدمة التوصيل متاحة طوال أيام الأسبوع"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              handleSave(
                "delivery_messages",
                settings.delivery_messages,
                "تم حفظ رسائل التوصيل بنجاح"
              )
            }
            disabled={savingKey === "delivery_messages"}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-sm transition-all shadow-xs flex items-center gap-2 disabled:opacity-50"
          >
            {savingKey === "delivery_messages" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            حفظ رسائل التوصيل
          </button>
        </div>
      </div>
    </div>
  );
}
