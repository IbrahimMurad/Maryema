import type { Attention, PublishGap } from "../../api/dashboard";
import { pieces } from "../../../i18n/format";

export const GAP_NAMES: Record<PublishGap, string> = {
  name_en: "الاسم بالإنجليزي",
  category: "القسم",
  price: "السعر",
  images: "الصور",
  colors: "الألوان",
  sizes: "المقاسات",
};

/** One line on why a product needs a look. */
export function issueOf(item: Attention): string {
  if (item.kind === "draft") return `مسودة ناقصها ${item.missing.map((gap) => GAP_NAMES[gap]).join(" و")}`;
  if (item.kind === "low") return item.pieces_left ? `فاضل ${pieces(item.pieces_left, "ar")} بس` : "مفيش ولا قطعة";
  const sizes = item.sizes_out.length ? `خلص مقاس ${item.sizes_out.join(" و")} في كل الألوان` : "";
  const rest = item.pieces_out.length
    ? `خلص ${item.pieces_out
        .slice(0, 2)
        .map((piece) => `${piece.color} ${piece.size}`)
        .join("، ")}`
    : "";
  return [sizes, rest].filter(Boolean).join(" · ");
}
