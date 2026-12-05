import type { Sort } from "../../../api/types";
import { useLanguage } from "../../../i18n/language";

export function useSortLabels(): Record<Sort, string> {
  const { t } = useLanguage();
  return { new: t.sortNew, price_low: t.sortLow, price_high: t.sortHigh };
}
