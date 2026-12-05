import type { ReactNode } from "react";

import { Icon } from "../../components/Icon";
import { useLanguage } from "../../i18n/language";
import { useModal } from "../../lib/useModal";
import styles from "./Sheet.module.css";

type Props = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** The white action bar under the content (filter, WhatsApp). */
  footer?: ReactNode;
};

/** A bottom sheet over a dimmed page: filter, sort, size guide, WhatsApp. */
export function Sheet({ title, onClose, children, footer }: Props) {
  const { t } = useLanguage();
  const ref = useModal<HTMLElement>(onClose);
  return (
    <div className={styles.layer}>
      <button type="button" className={styles.scrim} onClick={onClose} aria-label={t.close} tabIndex={-1} />
      <section ref={ref} role="dialog" aria-modal="true" aria-label={title} className={styles.sheet}>
        <div className={styles.grip}>
          <span />
        </div>
        <div className={styles.head}>
          <h2>{title}</h2>
          <button type="button" className={`mry-press ${styles.close}`} onClick={onClose} aria-label={t.close} data-autofocus>
            <Icon name="close" />
          </button>
        </div>
        <div className={`mry-scroll ${styles.body}`}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </section>
    </div>
  );
}
