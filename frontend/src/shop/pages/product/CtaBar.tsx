import { Icon } from "../../../components/Icon";
import { useLanguage } from "../../../i18n/language";
import { money } from "../../../i18n/format";
import { BottomBar } from "../../components/BottomBar";
import styles from "./CtaBar.module.css";

type Props = { total: number; soldOut: boolean; onQuickOrder: () => void; onAdd: () => void };

/** Order on WhatsApp straight away, or add to the bag: pinned to the bottom on phones. */
export function CtaBar({ total, soldOut, onQuickOrder, onAdd }: Props) {
  const { t, lang } = useLanguage();
  return (
    <BottomBar>
      <button
        type="button"
        className={`mry-press ${styles.whatsapp}`}
        onClick={onQuickOrder}
        disabled={soldOut}
        aria-label={t.orderWa}
        title={t.orderWa}
      >
        <Icon name="whatsapp" size={24} />
      </button>
      <button type="button" className={`mry-press ${styles.add}`} onClick={onAdd} disabled={soldOut}>
        <Icon name="bag" size={20} />
        {soldOut ? t.soldOut : `${t.addToBag} · ${money(total, lang)}`}
      </button>
    </BottomBar>
  );
}
