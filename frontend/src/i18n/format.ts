import type { Lang } from "./language";

/** 1250 → "1,250 ج.م" / "EGP 1,250", as the design writes prices. */
export function money(amount: number, lang: Lang): string {
  const value = Math.round(amount).toLocaleString("en-US");
  return lang === "en" ? `EGP ${value}` : `${value} ج.م`;
}

/** Arabic counts the way Egyptians say them: قطعة واحدة، قطعتين، 3 قطع، 11 قطعة. */
export function pieces(n: number, lang: Lang): string {
  if (lang === "en") return n === 0 ? "No pieces" : n === 1 ? "1 piece" : `${n} pieces`;
  if (n === 0) return "مفيش قطع";
  if (n === 1) return "قطعة واحدة";
  if (n === 2) return "قطعتين";
  return n <= 10 ? `${n} قطع` : `${n} قطعة`;
}

export function percentOff(price: number, salePrice: number): number {
  return Math.round((1 - salePrice / price) * 100);
}

/** "، " in Arabic lists, ", " in English. */
export function list(items: string[], lang: Lang): string {
  return items.join(lang === "en" ? ", " : "، ");
}

/** 201001234567 → "+20 100 123 4567"; written left to right in any page. */
export function prettyPhone(digits: string): string {
  if (/^20\d{10}$/.test(digits)) return `+20 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  return digits ? `+${digits}` : "";
}

/** fill("Only {n} left!", { n: 2 }) → "Only 2 left!" */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
