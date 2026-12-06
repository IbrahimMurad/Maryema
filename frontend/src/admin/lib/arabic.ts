/** Egyptian Arabic counting: "مفيش منتج", "منتج واحد", "منتجين", "3 منتجات", "11 منتج". */
export function plural(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 0) return `مفيش ${many}`;
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${n <= 10 ? few : many}`;
}

export const products = (n: number) => plural(n, "منتج واحد", "منتجين", "منتجات", "منتج");

const DAY = 24 * 60 * 60 * 1000;

/** How long ago, in calendar days: "النهارده", "امبارح", "من 3 أيام". */
export function ago(iso: string, now = new Date()): string {
  const then = new Date(iso);
  const midnight = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((midnight(now) - midnight(then)) / DAY);
  if (days <= 0) return "النهارده";
  if (days === 1) return "امبارح";
  if (days === 2) return "من يومين";
  return `من ${days} ${days <= 10 ? "أيام" : "يوم"}`;
}

const DIACRITICS = /[ً-ْٰـ]/g; // harakat, superscript alef, tatweel

/** One form for every spelling, as the server compares names:
 *  "فُستان" = "فستان", أ/إ/آ = ا, ة = ه, ى = ي, ٣٨ = 38, any case or spacing. */
export function fold(text: string): string {
  return text
    .replace(DIACRITICS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16))
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .join(" ");
}
