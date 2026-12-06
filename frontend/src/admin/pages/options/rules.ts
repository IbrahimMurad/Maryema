import type { Color, Size, SizeGroup } from "../../api/options";
import { fold } from "../../lib/arabic";

/** In the order the editor and the shop's filters list them. */
export const SIZE_GROUPS: { group: SizeGroup; label: string; option: string }[] = [
  { group: "one", label: "مقاس واحد (للطرح)", option: "مقاس واحد" },
  { group: "free", label: "فري سايز (للإسدالات)", option: "فري سايز" },
  { group: "letters", label: "حروف (للفساتين والخمارات)", option: "حروف" },
  { group: "length", label: "أطوال العبايات", option: "أطوال العبايات" },
];

export const HEX = /^#[0-9a-fA-F]{6}$/;

export type ColorForm = { id: number | null; nameAr: string; nameEn: string; hex: string };
export type ColorErrors = { hex?: string; ar?: string; en?: string };

const COLOR_MESSAGES = {
  required_ar: "الاسم بالعربي مطلوب",
  duplicate_ar: "فيه لون بنفس الاسم",
  required_en: "الاسم بالإنجليزي مطلوب",
  // The example sits in a left-to-right isolate (U+2066…U+2069), or it reads "D08478#".
  invalid_hex: "الكود لازم يكون # وبعدها 6 حروف أو أرقام، مثال: \u2066#D08478\u2069",
};

/** The server's checks, so most mistakes show before saving. */
export function colorErrors(form: ColorForm, colors: Color[]): ColorErrors {
  const errors: ColorErrors = {};
  const name = fold(form.nameAr);
  if (!HEX.test(form.hex.trim())) errors.hex = COLOR_MESSAGES.invalid_hex;
  if (!name) errors.ar = COLOR_MESSAGES.required_ar;
  else if (colors.some((color) => color.id !== form.id && fold(color.name_ar) === name)) errors.ar = COLOR_MESSAGES.duplicate_ar;
  if (!form.nameEn.trim()) errors.en = COLOR_MESSAGES.required_en;
  return errors;
}

/** A 400's errors as the form shows them; null if it names something else. */
export function colorServerErrors(errors: Partial<Record<string, string>>): ColorErrors | null {
  const pick = (key: string) => COLOR_MESSAGES[key as keyof typeof COLOR_MESSAGES] as string | undefined;
  const mapped: ColorErrors = {
    hex: errors.hex && pick(`${errors.hex}_hex`),
    ar: errors.name_ar && pick(`${errors.name_ar}_ar`),
    en: errors.name_en && pick(`${errors.name_en}_en`),
  };
  const found = Object.fromEntries(Object.entries(mapped).filter(([, message]) => message)) as ColorErrors;
  return Object.keys(found).length ? found : null;
}

export const MAX_SIZE = 8;

/** "  xxl " → "XXL": sizes are written once, the same in both languages. */
export const sizeLabel = (raw: string) => raw.split(/\s+/).filter(Boolean).join(" ").toUpperCase();

const SIZE_MESSAGES = {
  required: "اسم المقاس مطلوب",
  too_long: `اسم المقاس طويل، ${MAX_SIZE} حروف بالكتير`,
  duplicate: "المقاس ده موجود بالفعل",
};

export function sizeError(label: string, sizes: Size[]): string {
  if (!label) return SIZE_MESSAGES.required;
  if (label.length > MAX_SIZE) return SIZE_MESSAGES.too_long;
  if (sizes.some((size) => fold(size.name_ar) === fold(label))) return SIZE_MESSAGES.duplicate;
  return "";
}

export function sizeServerError(errors: Partial<Record<string, string>>): string | null {
  const code = errors.name;
  return code && code in SIZE_MESSAGES ? SIZE_MESSAGES[code as keyof typeof SIZE_MESSAGES] : null;
}
