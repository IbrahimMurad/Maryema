import { useQuery } from "@tanstack/react-query";

import { useLanguage } from "../i18n/language";
import { ApiError, post } from "./client";
import type { Customer, OrderLine, Shortage, WhatsAppOrder } from "./types";

/** The WhatsApp message for these lines, written (and stock-checked) by the server.
 * Nothing is stored, so it is a query: same order, same message. Without a
 * customer it is a quick order from a product page. */
export function useWhatsAppOrder(lines: OrderLine[], customer: Customer | null) {
  const { lang } = useLanguage();
  return useQuery({
    queryKey: ["whatsapp-order", lang, lines, customer],
    queryFn: () => post<WhatsAppOrder>("orders/whatsapp", lang, { lines, customer }),
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  });
}

/** The lines to fix when the order failed because pieces ran out. */
export function shortagesOf(error: unknown): Shortage[] {
  if (!(error instanceof ApiError) || error.status !== 409) return [];
  const body = error.body as { shortages?: Shortage[] } | null;
  return body?.shortages ?? [];
}
