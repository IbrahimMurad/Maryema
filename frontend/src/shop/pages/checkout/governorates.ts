import type { Lang } from "../../../i18n/language";

/** Egypt's 27 governorates, the biggest cities first: [key, Arabic, English]. */
export const GOVERNORATES: [string, string, string][] = [
  ["cairo", "القاهرة", "Cairo"],
  ["giza", "الجيزة", "Giza"],
  ["alex", "الإسكندرية", "Alexandria"],
  ["qalyubia", "القليوبية", "Qalyubia"],
  ["sharqia", "الشرقية", "Sharqia"],
  ["dakahlia", "الدقهلية", "Dakahlia"],
  ["gharbia", "الغربية", "Gharbia"],
  ["monufia", "المنوفية", "Monufia"],
  ["beheira", "البحيرة", "Beheira"],
  ["kafr-el-sheikh", "كفر الشيخ", "Kafr El Sheikh"],
  ["damietta", "دمياط", "Damietta"],
  ["port-said", "بورسعيد", "Port Said"],
  ["ismailia", "الإسماعيلية", "Ismailia"],
  ["suez", "السويس", "Suez"],
  ["faiyum", "الفيوم", "Faiyum"],
  ["beni-suef", "بني سويف", "Beni Suef"],
  ["minya", "المنيا", "Minya"],
  ["asyut", "أسيوط", "Asyut"],
  ["sohag", "سوهاج", "Sohag"],
  ["qena", "قنا", "Qena"],
  ["luxor", "الأقصر", "Luxor"],
  ["aswan", "أسوان", "Aswan"],
  ["red-sea", "البحر الأحمر", "Red Sea"],
  ["new-valley", "الوادي الجديد", "New Valley"],
  ["matrouh", "مطروح", "Matrouh"],
  ["north-sinai", "شمال سيناء", "North Sinai"],
  ["south-sinai", "جنوب سيناء", "South Sinai"],
];

export function governorateName(key: string, lang: Lang): string {
  const row = GOVERNORATES.find(([id]) => id === key);
  return row ? (lang === "en" ? row[2] : row[1]) : "";
}
