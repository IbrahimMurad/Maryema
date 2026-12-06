import type { SettingsErrors, SettingsInput, StoreSettings } from "../../api/settings";
import { ago } from "../../lib/arabic";

export type Draft = SettingsInput;

/** The fields that can block a save, in the order the summary lists them. */
export const FIELD_IDS = {
  name_ar: "adm-s-nameAr",
  name_en: "adm-s-nameEn",
  whatsapp: "adm-s-wa",
  instagram: "adm-s-insta",
  facebook: "adm-s-fb",
  tiktok: "adm-s-tiktok",
} as const;

export type FieldKey = keyof typeof FIELD_IDS;
export type Errors = Partial<Record<FieldKey, string>>;

// The server's checks, as maryema/store/services.py has them.
export const EGYPTIAN_MOBILE = /^20(10|11|12|15)\d{8}$/;
const LINK = /^https:\/\/\S+\.\S+$/;
const SOCIAL = ["instagram", "facebook", "tiktok"] as const;

const MESSAGES = {
  name_ar: "اسم المتجر بالعربي مطلوب",
  name_en: "اسم المتجر بالإنجليزي مطلوب",
  whatsappMissing: "رقم واتساب مطلوب، عليه بتوصل كل الطلبات",
  whatsappInvalid: "الرقم المصري بيبدأ بـ 20 وبعده 10 أرقام، زي 201012345678",
  link: "الرابط لازم يبدأ بـ https://",
} as const;

export const DEFAULT_GREETING = "السلام عليكم، حابة أطلب:";

export function fromSettings({ updated_at, ...input }: StoreSettings): Draft {
  return input;
}

/** "+20 101 234 5678" → "201012345678": the field keeps digits only. */
export const digits = (text: string) => text.replace(/\D/g, "").slice(0, 15);

export function errorsOf(draft: Draft): Errors {
  const errors: Errors = {};
  if (!draft.name_ar.trim()) errors.name_ar = MESSAGES.name_ar;
  if (!draft.name_en.trim()) errors.name_en = MESSAGES.name_en;
  if (!draft.whatsapp) errors.whatsapp = MESSAGES.whatsappMissing;
  else if (!EGYPTIAN_MOBILE.test(draft.whatsapp)) errors.whatsapp = MESSAGES.whatsappInvalid;
  for (const key of SOCIAL) {
    const link = draft[key].trim();
    if (link && !LINK.test(link)) errors[key] = MESSAGES.link;
  }
  return errors;
}

/** A 400 in the same words as the checks above; null if none of it applies. */
export function serverErrors(codes: SettingsErrors): Errors | null {
  const errors: Errors = {};
  if (codes.name_ar) errors.name_ar = MESSAGES.name_ar;
  if (codes.name_en) errors.name_en = MESSAGES.name_en;
  if (codes.whatsapp) errors.whatsapp = codes.whatsapp === "required" ? MESSAGES.whatsappMissing : MESSAGES.whatsappInvalid;
  for (const key of SOCIAL) if (codes[key]) errors[key] = MESSAGES.link;
  return Object.keys(errors).length ? errors : null;
}

/** "آخر حفظ: النهارده 3:42 م", or just the day once it's older than yesterday. */
export function savedAt(iso: string, now = new Date()): string {
  const day = ago(iso, now);
  if (day !== "النهارده" && day !== "امبارح") return `آخر حفظ: ${day}`;
  const time = new Date(iso).toLocaleTimeString("ar-EG-u-nu-latn", { hour: "numeric", minute: "2-digit" });
  return `آخر حفظ: ${day} ${time}`;
}

/** A customer's order as it reaches the owner, in the words
 *  maryema/orders/services.py writes it. */
export function sampleOrder(greeting: string): string {
  return [
    greeting.trim() || DEFAULT_GREETING,
    "• عباية كريب بأكمام واسعة (فحمي · 54) × 1 = 720 ج.م",
    "• طرحة جيرسيه مطفية (مرجاني · مقاس واحد) × 2 = 360 ج.م",
    "المجموع: 1,080 ج.م",
    "",
    "الاسم: سارة أحمد",
    "رقم الموبايل: 01012345678",
    "المحافظة: الجيزة",
    "العنوان بالتفصيل: 6 أكتوبر، الحي التاني، عمارة 12",
    "رقم الطلب: M-7K2QF",
  ].join("\n");
}

/** What every settings card gets: the draft, a way to change it, its errors. */
export type CardProps = { draft: Draft; set: (update: Partial<Draft>) => void; errors: Errors };

export type Lang = "ar" | "en";
