import type { Attribute } from "../../api/options";
import { fold, plural, products } from "../../lib/arabic";

export type AttributeForm = { id: number | null; nameAr: string; nameEn: string };

/** The server's check on a name, so it shows before saving. */
export function nameError(form: AttributeForm, attributes: Attribute[]): string {
  const name = fold(form.nameAr);
  if (!name) return "اسم الخاصية مطلوب";
  if (attributes.some((one) => one.id !== form.id && fold(one.name_ar) === name)) return "فيه خاصية بنفس الاسم";
  return "";
}

export function valueError(value: string, attribute: Attribute): string {
  const folded = fold(value);
  if (!folded) return "الاختيار بالعربي مطلوب";
  if (attribute.values.some((one) => fold(one.value_ar) === folded)) return `«${value.trim()}» موجود بالفعل في ${attribute.name_ar}`;
  return "";
}

/** A 400 on a name or value: the same words as the checks above. */
export function serverError(errors: Partial<Record<string, string>>, value: string, attribute?: Attribute): string | null {
  const code = errors.name_ar ?? errors.value_ar;
  if (code === "required") return errors.name_ar ? "اسم الخاصية مطلوب" : "الاختيار بالعربي مطلوب";
  if (code === "duplicate") return errors.name_ar ? "فيه خاصية بنفس الاسم" : `«${value.trim()}» موجود بالفعل في ${attribute?.name_ar ?? ""}`;
  return null;
}

/** "هتتحذف هي و3 اختيارات، وهتتشال من 5 منتجات. …" */
export function deleteBody(attribute: Attribute): string {
  const count = attribute.values.length;
  const values = count ? `هتتحذف هي و${plural(count, "اختيار واحد", "اختيارين", "اختيارات", "اختيار")}` : "هتتحذف";
  const used = attribute.product_count ? `، وهتتشال من ${products(attribute.product_count)}` : "";
  return `${values}${used}. مش هينفع نرجّعها بعد كده.`;
}

/** Placeholder examples, one per card in turn. */
export const EXAMPLES = ["قطن", "واسعة", "شتوي", "مش شفاف"];
