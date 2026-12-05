import type { ProductCard } from "../../api/types";
import type { Lang } from "../../i18n/language";
import { percentOff } from "../../i18n/format";
import type { Strings } from "../../i18n/shop-strings";

export type Badge = { text: string; tone: "dark" | "sale" | "new" };

/** One badge per piece, in this order: sold out, the discount, new. */
export function badgeOf(card: ProductCard, t: Strings, lang: Lang): Badge | null {
  if (card.sold_out) return { text: t.soldOut, tone: "dark" };
  if (card.sale_price !== null) {
    const off = percentOff(card.price, card.sale_price);
    return { text: lang === "en" ? `${off}% off` : `خصم ${off}%`, tone: "sale" };
  }
  if (card.is_new) return { text: t.newBadge, tone: "new" };
  return null;
}
