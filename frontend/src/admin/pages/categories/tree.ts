import type { Category } from "../../api/categories";
import { fold, plural, products } from "../../lib/arabic";

/** A top-level category with its sub-categories, as the page lists them. */
export type Section = { category: Category; subs: Category[]; total: number };

/** The list comes each section followed by its subs: group it back. */
export function sectionsOf(categories: Category[]): Section[] {
  const subs = (id: number) => categories.filter((category) => category.parent_id === id);
  return categories
    .filter((category) => category.parent_id === null)
    .map((category) => {
      const children = subs(category.id);
      const total = children.reduce((sum, child) => sum + child.product_count, category.product_count);
      return { category, subs: children, total };
    });
}

export type CategoryForm = { id: number | null; nameAr: string; nameEn: string; parent: number | null };
export type FormErrors = { ar?: string; en?: string };

const MESSAGES = {
  ar: { required: "الاسم بالعربي مطلوب", duplicate: "فيه قسم بنفس الاسم في نفس المستوى" },
  en: { required: "الاسم بالإنجليزي مطلوب", duplicate: "الاسم ده مستخدم في نفس المستوى" },
};

/** The checks the server makes, so most mistakes show before saving. */
export function formErrors(form: CategoryForm, categories: Category[]): FormErrors {
  const siblings = categories.filter((other) => other.parent_id === form.parent && other.id !== form.id);
  const errors: FormErrors = {};
  for (const [key, value, field] of [
    ["ar", form.nameAr, "name_ar"],
    ["en", form.nameEn, "name_en"],
  ] as const) {
    const name = fold(value);
    if (!name) errors[key] = MESSAGES[key].required;
    else if (siblings.some((other) => fold(other[field]) === name)) errors[key] = MESSAGES[key].duplicate;
  }
  return errors;
}

const isCode = (code: string | undefined): code is keyof typeof MESSAGES.ar => code === "required" || code === "duplicate";

/** A 400's errors on the names; null when it is about the tree (the page is stale). */
export function serverErrors(errors: Partial<Record<string, string>>): FormErrors | null {
  if (errors.parent_id) return null;
  const mapped: FormErrors = {};
  if (isCode(errors.name_ar)) mapped.ar = MESSAGES.ar[errors.name_ar];
  if (isCode(errors.name_en)) mapped.en = MESSAGES.en[errors.name_en];
  return mapped.ar || mapped.en ? mapped : null;
}

/** Why a category can't go yet: "تحته قسمين فرعيين، وفيه 5 منتجات. لازم…". */
export function inUseBody(subcategories: number, productCount: number): string {
  const parts = [
    subcategories ? `تحته ${plural(subcategories, "قسم فرعي واحد", "قسمين فرعيين", "أقسام فرعية", "قسم فرعي")}` : "",
    productCount ? `فيه ${products(productCount)}` : "",
  ];
  return `${parts.filter(Boolean).join("، و")}. لازم يتنقلوا لقسم تاني الأول عشان مفيش منتج يضيع من المتجر.`;
}
