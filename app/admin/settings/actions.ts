/**
 * Metro El Faisal — Admin Server Actions for Store Settings
 *
 * Secure server actions for fetching and updating store settings in Supabase.
 * Enforces `authorizeAdmin()` on every read and write.
 *
 * NOTE: The live `store_settings` table stores each key's `value` as a JSON
 * object with a specific shape. This module uses that shape (objects) and
 * validates it server-side before writing.
 */

"use server";

import { authorizeAdmin, createSSRClient } from "@/lib/supabase/ssr";
import { revalidatePath } from "next/cache";

const ALLOWED_SETTING_KEYS = [
  "store_address",
  "whatsapp_numbers",
  "whatsapp_group_url",
  "facebook_url",
  "landline",
  "working_hours",
  "delivery_messages",
] as const;

type SettingKey = (typeof ALLOWED_SETTING_KEYS)[number];

type AdminSettingsMap = Record<SettingKey, unknown>;

/** Safely read a string field from a JSON object value. */
function strField(value: unknown, field: string): string {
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

/** Validates a value for a given key; returns an error string or null. */
function validateValue(key: SettingKey, value: unknown): string | null {
  switch (key) {
    case "store_address": {
      const text = strField(value, "text");
      if (!text.trim()) return "عنوان المتجر مطلوب.";
      if (text.length > 500) return "عنوان المتجر طويل جداً (الحد الأقصى 500 حرف).";
      return null;
    }
    case "landline": {
      const number = strField(value, "number");
      if (!number.trim()) return "رقم الهاتف الأرضي مطلوب.";
      if (!/^\d{9,15}$/.test(number.replace(/\D/g, ""))) {
        return "رقم الهاتف الأرضي غير صالح (يجب أن يتكون من أرقام).";
      }
      return null;
    }
    case "working_hours": {
      const text = strField(value, "text");
      if (!text.trim()) return "أوقات العمل مطلوبة.";
      if (text.length > 200) return "نص أوقات العمل طويل جداً (الحد الأقصى 200 حرف).";
      return null;
    }
    case "facebook_url": {
      const url = strField(value, "url");
      if (!url.trim()) return "رابط فيسبوك مطلوب.";
      if (!/^https?:\/\//i.test(url) && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+([^\s]*)$/i.test(url)) {
        return "رابط فيسبوك غير صالح.";
      }
      return null;
    }
    case "whatsapp_group_url": {
      const url = strField(value, "url");
      if (!url.trim()) return "رابط مجموعة الواتساب مطلوب.";
      try {
        const parsed = new URL(url);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          return "رابط مجموعة الواتساب يجب أن يبدأ بـ http أو https.";
        }
        return null;
      } catch {
        return "رابط مجموعة الواتساب غير صالح.";
      }
    }
    case "whatsapp_numbers": {
      const obj = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
      const primary = obj.primary && typeof obj.primary === "object" ? (obj.primary as Record<string, unknown>) : {};
      const secondary = obj.secondary && typeof obj.secondary === "object" ? (obj.secondary as Record<string, unknown>) : {};
      const primaryNumber = strField(primary, "number");
      const secondaryNumber = strField(secondary, "number");
      if (!primaryNumber.trim()) return "رقم الواتساب الرئيسي مطلوب.";
      if (!/^\d{9,15}$/.test(primaryNumber.replace(/\D/g, ""))) {
        return "رقم الواتساب الرئيسي غير صالح (يجب أن يتكون من أرقام).";
      }
      if (secondaryNumber.trim() && !/^\d{9,15}$/.test(secondaryNumber.replace(/\D/g, ""))) {
        return "رقم الواتساب الثانوي غير صالح (يجب أن يتكون من أرقام).";
      }
      return null;
    }
    case "delivery_messages": {
      const dm = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
      const timeText = strField(dm, "time_text");
      const freeText = strField(dm, "free_delivery_text");
      const note = strField(dm, "note");
      if (!timeText.trim()) return "نص مدة التوصيل مطلوب.";
      if (!freeText.trim()) return "نص التوصيل المجاني مطلوب.";
      if (note.length > 500) return "نص ملاحظة التوصيل طويل جداً (الحد الأقصى 500 حرف).";
      if (timeText.length > 200) return "نص مدة التوصيل طويل جداً (الحد الأقصى 200 حرف).";
      if (freeText.length > 200) return "نص التوصيل المجاني طويل جداً (الحد الأقصى 200 حرف).";
      return null;
    }
    default:
      return "مفتاح الإعداد غير مسموح به.";
  }
}

/** Normalizes a raw form value into the canonical object shape for the key. */
function normalizeValue(key: SettingKey, value: unknown): unknown {
  if (value === undefined || value === null) return value;
  if (typeof value === "string") {
    switch (key) {
      case "store_address":
      case "working_hours":
        return { text: value };
      case "landline":
        return { number: value };
      case "facebook_url":
      case "whatsapp_group_url":
        return { url: value };
      default:
        return value;
    }
  }
  if (value && typeof value === "object") {
    switch (key) {
      case "whatsapp_numbers": {
        const obj = value as Record<string, unknown>;
        const primary = (obj.primary ?? {}) as Record<string, unknown>;
        const secondary = (obj.secondary ?? {}) as Record<string, unknown>;
        return {
          primary: {
            label: strField(primary, "label") || "الرقم الرئيسي",
            number: strField(primary, "number") || "",
            international:
              strField(primary, "international") ||
              `20${strField(primary, "number").replace(/^0/, "")}`,
          },
          secondary: {
            label: strField(secondary, "label") || "الرقم الثانوي",
            number: strField(secondary, "number") || "",
            international:
              strField(secondary, "international") ||
              `20${strField(secondary, "number").replace(/^0/, "")}`,
          },
        };
      }
      case "delivery_messages":
        return {
          time_text: "",
          free_delivery_text: "",
          note: "",
          ...(value as Record<string, unknown>),
        };
      default:
        return value;
    }
  }
  return value;
}

export async function adminGetAllSettings(): Promise<AdminSettingsMap> {
  await authorizeAdmin();
  const supabase = await createSSRClient();

  const { data, error } = await supabase
    .from("store_settings")
    .select("key, value");

  if (error) {
    throw new Error(`فشل تحميل الإعدادات: ${error.message}`);
  }

  const settingsMap: Record<string, unknown> = {};
  for (const row of data ?? []) {
    settingsMap[row.key] = row.value;
  }

  const result: Partial<AdminSettingsMap> = {};
  for (const key of ALLOWED_SETTING_KEYS) {
    if (key in settingsMap) result[key] = settingsMap[key];
  }
  return result as AdminSettingsMap;
}

export async function adminUpdateSetting(
  key: string,
  value: unknown
): Promise<{ success: boolean; error?: string }> {
  try {
    await authorizeAdmin();

    if (!ALLOWED_SETTING_KEYS.includes(key as SettingKey)) {
      return { success: false, error: "مفتاح الإعداد غير مسموح به." };
    }

    const normalized = normalizeValue(key as SettingKey, value);
    const validationError = validateValue(key as SettingKey, normalized);
    if (validationError) {
      return { success: false, error: validationError };
    }

    const supabase = await createSSRClient();

    const { error } = await supabase
      .from("store_settings")
      .upsert(
        {
          key,
          value: normalized,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

    if (error) {
      return { success: false, error: `فشل حفظ الإعدادات: ${error.message}` };
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/settings", "page");

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "حدث خطأ غير متوقع.";
    return { success: false, error: message };
  }
}
