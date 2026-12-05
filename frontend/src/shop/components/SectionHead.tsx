import { Link } from "react-router";

import { useLanguage } from "../../i18n/language";
import styles from "./SectionHead.module.css";

/** A section title with "See all" at the other end. */
export function SectionHead({ title, to }: { title: string; to?: string }) {
  const { t } = useLanguage();
  return (
    <div className={styles.head}>
      <h2>{title}</h2>
      {to && (
        <Link to={to} className={`mry-link ${styles.all}`}>
          {t.seeAll}
        </Link>
      )}
    </div>
  );
}
