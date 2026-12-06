/** Egyptian Arabic counting: "مفيش قطعة", "قطعة واحدة", "قطعتين", "3 قطع", "11 قطعة". */
export function plural(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 0) return `مفيش ${many}`;
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${n <= 10 ? few : many}`;
}

export const pieces = (n: number) => plural(n, "قطعة واحدة", "قطعتين", "قطع", "قطعة");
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

/** "201001234567" → "+20 100 123 4567", the way the owner reads a number. */
export function phoneNumber(digits: string): string {
  if (/^20\d{10}$/.test(digits)) return `+20 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  return digits ? `+${digits}` : "—";
}
