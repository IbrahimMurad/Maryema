import { useLanguage } from "../../i18n/language";
import { useToast } from "../../components/toast/context";
import { toggleSaved } from "./saved";

/** Save or unsave a piece and say so in the toast. */
export function useSaveToggle(): (productId: number) => void {
  const { t } = useLanguage();
  const toast = useToast();
  return (productId) => toast({ text: toggleSaved(productId) ? t.savedToast : t.unsavedToast });
}
