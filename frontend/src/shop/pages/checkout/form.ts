import type { Customer } from "../../../api/types";
import type { Lang } from "../../../i18n/language";
import { governorateName } from "./governorates";

/** The checkout form; `gov` is a governorate key. */
export type Details = { name: string; phone: string; gov: string; address: string; note: string };

export type DetailErrors = Partial<Record<"name" | "phone" | "gov" | "address", true>>;

export const EMPTY_DETAILS: Details = { name: "", phone: "", gov: "", address: "", note: "" };

/** "010 0123-4567" → "01001234567" */
export const cleanPhone = (phone: string) => phone.replace(/[\s-]/g, "");

/** The same rules the server applies, so mistakes show before sending. */
export function errorsOf(details: Details): DetailErrors {
  const errors: DetailErrors = {};
  if (details.name.trim().length < 2) errors.name = true;
  if (!/^01\d{9}$/.test(cleanPhone(details.phone))) errors.phone = true;
  if (!details.gov) errors.gov = true;
  if (details.address.trim().length < 8) errors.address = true;
  return errors;
}

/** What goes into the WhatsApp message, the governorate as the shopper reads it. */
export function toCustomer(details: Details, lang: Lang): Customer {
  return {
    name: details.name.trim(),
    phone: cleanPhone(details.phone),
    governorate: governorateName(details.gov, lang),
    address: details.address.trim(),
    note: details.note.trim(),
  };
}
