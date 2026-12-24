/**
 * Metro El Faisal — Public Store Settings Data Layer
 *
 * Fetches store settings for the public storefront with caching and fallbacks.
 *
 * The live `store_settings` table stores each key's `value` as a JSON object
 * (e.g. store_address → { text }, landline → { number }, facebook_url →
 * { url }, whatsapp_group_url → { url }, working_hours → { text },
 * whatsapp_numbers → { primary: { label, number, international }, secondary:
 * {...} }, delivery_messages → { time_text, free_delivery_text, note }).
 * This module normalizes those shapes into PublicStoreSettings.
 */

import { getSupabaseClient } from "@/lib/supabase/client";
import { siteInfo } from "@/data/site-info";
import { unstable_cache } from "next/cache";

export interface WhatsAppNumber {
  label: string;
  number: string;
  international: string;
}

export interface PublicStoreSettings {
  address: string;
  whatsappNumbers: {
    primary: WhatsAppNumber;
    secondary: WhatsAppNumber;
  };
  whatsappGroupUrl: string;
  facebookUrl: string;
  landline: string;
  workingHours: string;
  deliveryMessages: {
    time_text: string;
    free_delivery_text: string;
    note: string;
  };
}

/** Safely extract a string from a value that may be an object or a bare string. */
function asString(value: unknown, field: string): string {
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

/** Safely read a nested field from an object value, defaulting to a fallback. */
function nested(value: unknown, key: string, fallback: string): string {
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const child = obj[key];
    if (child && typeof child === "object") {
      const obj2 = child as Record<string, unknown>;
      for (const v of Object.values(obj2)) {
        if (typeof v === "string") return v;
      }
    }
  }
  return fallback;
}

const FALLBACK_SETTINGS: PublicStoreSettings = {
  address: siteInfo.address,
  whatsappNumbers: {
    primary: {
      label: "الرقم الرئيسي",
      number: siteInfo.whatsappPrimary,
      international: `20${siteInfo.whatsappPrimary.slice(1)}`,
    },
    secondary: {
      label: "الرقم الثانوي",
      number: siteInfo.whatsappSecondary,
      international: `20${siteInfo.whatsappSecondary.slice(1)}`,
    },
  },
  whatsappGroupUrl: "https://chat.whatsapp.com/FZWKkRyuI0a71Jxk09dh0W?s=sw&p=i&iam=2",
  facebookUrl: siteInfo.facebook,
  landline: siteInfo.landline,
  workingHours: siteInfo.workingHours,
  deliveryMessages: {
    time_text: "مدة توصيل الأوردر من 20 إلى 30 دقيقة",
    free_delivery_text: "التوصيل مجاني عند الطلب بـ 1000 جنيه",
    note: "",
  },
};

export const getPublicStoreSettings = unstable_cache(
  async (): Promise<PublicStoreSettings> => {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("store_settings")
        .select("key, value")
        .in("key", [
          "store_address",
          "whatsapp_numbers",
          "whatsapp_group_url",
          "facebook_url",
          "landline",
          "working_hours",
          "delivery_messages",
        ]);

      if (error || !data) {
        throw new Error(error?.message || "Failed to load settings");
      }

      const map: Record<string, unknown> = {};
      for (const row of data) {
        map[row.key] = row.value;
      }

      return {
        address: asString(map.store_address, "text") || FALLBACK_SETTINGS.address,
        whatsappNumbers: {
          primary: {
            label: nested(map.whatsapp_numbers, "primary", "الرقم الرئيسي") || FALLBACK_SETTINGS.whatsappNumbers.primary.label,
            number:
              nested(map.whatsapp_numbers, "primary", "") ||
              (typeof map.whatsapp_numbers === "string" ? map.whatsapp_numbers : "") ||
              FALLBACK_SETTINGS.whatsappNumbers.primary.number,
            international:
              nested(map.whatsapp_numbers, "primary", "") ||
              `20${String(
                (map.whatsapp_numbers as { primary?: { number?: string } } | undefined)?.primary?.number ??
                  siteInfo.whatsappPrimary
              ).slice(1)}`,
          },
          secondary: {
            label: nested(map.whatsapp_numbers, "secondary", "الرقم الثانوي") || FALLBACK_SETTINGS.whatsappNumbers.secondary.label,
            number:
              nested(map.whatsapp_numbers, "secondary", "") ||
              FALLBACK_SETTINGS.whatsappNumbers.secondary.number,
            international:
              nested(map.whatsapp_numbers, "secondary", "") ||
              `20${String(
                (map.whatsapp_numbers as { secondary?: { number?: string } } | undefined)?.secondary?.number ??
                  siteInfo.whatsappSecondary
              ).slice(1)}`,
          },
        },
        whatsappGroupUrl: asString(map.whatsapp_group_url, "url") || FALLBACK_SETTINGS.whatsappGroupUrl,
        facebookUrl: asString(map.facebook_url, "url") || FALLBACK_SETTINGS.facebookUrl,
        landline: asString(map.landline, "number") || FALLBACK_SETTINGS.landline,
        workingHours: asString(map.working_hours, "text") || FALLBACK_SETTINGS.workingHours,
        deliveryMessages: {
          time_text: asString(map.delivery_messages, "time_text") || FALLBACK_SETTINGS.deliveryMessages.time_text,
          free_delivery_text:
            asString(map.delivery_messages, "free_delivery_text") ||
            FALLBACK_SETTINGS.deliveryMessages.free_delivery_text,
          note: asString(map.delivery_messages, "note") || FALLBACK_SETTINGS.deliveryMessages.note,
        },
      };
    } catch {
      return FALLBACK_SETTINGS;
    }
  },
  ["public-store-settings"],
  { revalidate: 300, tags: ["settings"] }
);
