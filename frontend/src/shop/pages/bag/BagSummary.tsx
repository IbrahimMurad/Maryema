import { Icon } from "../../../components/Icon";
import { useLanguage } from "../../../i18n/language";
import { money } from "../../../i18n/format";
import styles from "./BagPage.module.css";

/** Subtotal, delivery (set on WhatsApp), total, and how paying works. */
export function BagSummary({ subtotal }: { subtotal: number }) {
  const { t, lang } = useLanguage();
  return (
    <section className={styles.summary}>
      <div className={styles.sumRow}>
        <span>{t.subtotal}</span>
        <strong>{money(subtotal, lang)}</strong>
      </div>
      <div className={styles.sumRow}>
        <span>{t.deliveryFee}</span>
        <span className={styles.later}>{t.deliveryLater}</span>
      </div>
      <div className={styles.rule} />
      <div className={`${styles.sumRow} ${styles.total}`}>
        <span>{t.total}</span>
        <span>{money(subtotal, lang)}</span>
      </div>
      <p className={styles.payNote}>
        <Icon name="info" size={18} />
        {t.payNote}
      </p>
    </section>
  );
}
