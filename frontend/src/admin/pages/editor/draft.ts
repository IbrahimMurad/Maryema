import type { Category } from "../../api/categories";
import type { EditProduct, ProductInput, SaveErrors } from "../../api/editor";
import type { Size } from "../../api/options";
import type { Status } from "../../api/types";
import { money } from "../../../i18n/format";

export type DraftImage = { id: number; url: string; colorId: number | null; alt: string };

/** What the editor's form holds. Prices are text as typed; stock by "color|size". */
export type Draft = {
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  top: number | null;
  sub: number | null;
  price: string;
  sale: string;
  status: Status;
  attrs: number[];
  images: DraftImage[];
  colors: number[];
  sizes: number[];
  stock: Record<string, number | "">;
};

export const MAX_IMAGES = 6;
export const cell = (color: number, size: number) => `${color}|${size}`;

export const EMPTY_DRAFT: Draft = {
  nameAr: "",
  nameEn: "",
  descAr: "",
  descEn: "",
  top: null,
  sub: null,
  price: "",
  sale: "",
  status: "draft",
  attrs: [],
  images: [],
  colors: [],
  sizes: [],
  stock: {},
};

/** Sizes in the store's size order. */
export const inSizeOrder = (ids: number[], sizes: Size[]) =>
  sizes.filter((size) => ids.includes(size.id)).map((size) => size.id);

export function fromProduct(product: EditProduct, categories: Category[], sizes: Size[]): Draft {
  const category = categories.find((item) => item.id === product.category_id);
  const stock: Draft["stock"] = {};
  for (const row of product.stock) stock[cell(row.color_id, row.size_id)] = row.stock;
  return {
    nameAr: product.name_ar,
    nameEn: product.name_en,
    descAr: product.description_ar,
    descEn: product.description_en,
    top: category ? (category.parent_id ?? category.id) : null,
    sub: category?.parent_id ? category.id : null,
    price: product.price ? String(product.price) : "",
    sale: product.sale_price !== null ? String(product.sale_price) : "",
    status: product.status,
    attrs: product.attribute_value_ids,
    images: product.images.map((image) => ({ id: image.id, url: image.url, colorId: image.color_id, alt: image.alt })),
    colors: [...new Set(product.stock.map((row) => row.color_id))],
    sizes: inSizeOrder([...new Set(product.stock.map((row) => row.size_id))], sizes),
    stock,
  };
}

const number = (text: string) => Number(text) || 0;

export function toInput(draft: Draft): ProductInput {
  return {
    name_ar: draft.nameAr.trim(),
    name_en: draft.nameEn.trim(),
    description_ar: draft.descAr.trim(),
    description_en: draft.descEn.trim(),
    category_id: draft.sub ?? draft.top,
    price: number(draft.price),
    sale_price: draft.sale === "" ? null : number(draft.sale),
    status: draft.status,
    attribute_value_ids: draft.attrs,
    images: draft.images.map((image) => ({ id: image.id, color_id: image.colorId, alt: image.alt.trim() })),
    stock: draft.colors.flatMap((color) =>
      draft.sizes.map((size) => ({ color_id: color, size_id: size, stock: Number(draft.stock[cell(color, size)]) || 0 })),
    ),
  };
}

export type FieldKey = "ar" | "en" | "cat" | "price" | "sale" | "imgs" | "colors" | "sizes";
export type Errors = Partial<Record<FieldKey, string>>;

/** The form's own checks; publishing asks for everything a shopper sees. */
export function errorsOf(draft: Draft, publishing = draft.status === "published"): Errors {
  const errors: Errors = {};
  const price = number(draft.price);
  if (!draft.nameAr.trim()) errors.ar = "اسم المنتج بالعربي مطلوب";
  if (draft.sale !== "" && price && number(draft.sale) >= price)
    errors.sale = `سعر الخصم لازم يكون أقل من السعر الأصلي (${money(price, "ar")})`;
  if (publishing) {
    if (!draft.nameEn.trim()) errors.en = "الاسم بالإنجليزي مطلوب لنسخة المتجر الإنجليزي";
    if (draft.top === null) errors.cat = "القسم مطلوب عشان المنتج يظهر في مكانه";
    if (!price) errors.price = "السعر مطلوب";
    if (!draft.images.length) errors.imgs = "صورة واحدة على الأقل";
    if (!draft.colors.length) errors.colors = "لون واحد على الأقل";
    if (!draft.sizes.length) errors.sizes = "مقاس واحد على الأقل";
  }
  return errors;
}

const SERVER_FIELDS: Record<string, FieldKey> = {
  name_en: "en",
  category: "cat",
  price: "price",
  sale_price: "sale",
  images: "imgs",
  colors: "colors",
  sizes: "sizes",
};

/** A 400 from the server as the form's messages; null when it names
 * something the form can't fix (data changed in another tab). */
export function serverErrors(errors: SaveErrors, draft: Draft): Errors | null {
  const all = errorsOf(draft, true);
  const mapped: Errors = {};
  for (const [field, code] of Object.entries(errors)) {
    const key = SERVER_FIELDS[field];
    if (!key || (code !== "required" && code !== "not_below_price")) return null;
    mapped[key] = all[key] ?? (key === "sale" ? "سعر الخصم لازم يكون أقل من السعر الأصلي" : "مطلوب");
  }
  return mapped;
}

export function stockTotal(draft: Draft): number {
  return draft.colors.reduce(
    (sum, color) => sum + draft.sizes.reduce((row, size) => row + (Number(draft.stock[cell(color, size)]) || 0), 0),
    0,
  );
}

/** "Ready to publish?" in the side panel. */
export function checksOf(draft: Draft): { label: string; done: boolean }[] {
  const gaps = errorsOf(draft, true);
  return [
    { label: "الاسم بالعربي والإنجليزي", done: !gaps.ar && !gaps.en },
    { label: "القسم", done: !gaps.cat },
    { label: "السعر", done: !gaps.price && !gaps.sale },
    { label: "صورة واحدة على الأقل", done: !gaps.imgs },
    { label: "لون ومقاس", done: !gaps.colors && !gaps.sizes },
    { label: "فيه مخزون", done: stockTotal(draft) > 0 },
  ];
}
