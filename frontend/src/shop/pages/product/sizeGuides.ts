import type { SizeGuide } from "../../../api/types";
import type { Lang } from "../../../i18n/language";
import type { Strings } from "../../../i18n/shop-strings";

export type GuideTable = { note: string; head: [string, string]; rows: [string, string][] };

/** The size guide tables from the design, one per kind of piece.
 * Row keys match size names, so the picked size is highlighted. */
export function sizeGuide(kind: SizeGuide, t: Strings, lang: Lang): GuideTable | null {
  const en = lang === "en";
  const cm = (from: number, to: number) => (en ? `${from} to ${to} cm` : `${from} لـ ${to} سم`);
  switch (kind) {
    case "one":
      return {
        note: t.guideNoteOne,
        head: [t.measure, en ? "Dimensions" : "المقاس"],
        rows: [[t.oneSize, en ? "180 × 70 cm" : "180 × 70 سم"]],
      };
    case "free":
      return {
        note: t.guideNote,
        head: [t.measure, t.yourHeight],
        rows: [[t.oneSize, en ? "150 to 170 cm" : "من 150 لـ 170 سم"]],
      };
    case "length":
      return {
        note: t.guideNote,
        head: [t.length, t.yourHeight],
        rows: [
          ["52", cm(150, 155)],
          ["54", cm(155, 160)],
          ["56", cm(160, 165)],
          ["58", cm(165, 170)],
        ],
      };
    case "khimar":
      return {
        note: t.guideNoteKhimar,
        head: [t.size, t.length],
        rows: [
          ["M", en ? "To the waist, 90 cm" : "لحد الوسط، 90 سم"],
          ["L", en ? "Below the waist, 110 cm" : "تحت الوسط، 110 سم"],
        ],
      };
    case "dress":
      return {
        note: t.guideNoteDress,
        head: [t.size, "EU"],
        rows: [
          ["S", "36–38"],
          ["M", "40–42"],
          ["L", "44–46"],
          ["XL", "48–50"],
        ],
      };
    default:
      return null;
  }
}
